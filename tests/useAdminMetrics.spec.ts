/**
 * Tests unitaires de `useAdminMetrics` (V4.3).
 *
 * Stratégie : DI du `fetchFn` (aucun réseau) + fake timers pour
 * l'auto-refresh. ⚠️ À lancer en local (`npm run test`) — vitest ne tourne
 * pas dans la sandbox Cowork (node_modules build Windows).
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { useAdminMetrics, type FetchLike } from '../composables/useAdminMetrics'
import type { AdminMetrics } from '../services/schemas'

const validMetrics: AdminMetrics = {
  generatedAt: '2026-06-04T12:00:00.000Z',
  source: 'mock',
  kpis: {
    diagnosticsCompleted: 42,
    sessionsStarted: 67,
    completionRate: 42 / 67,
    optInConfirmed: 48,
    optInRate: 48 / 67,
    npsAverage30d: 8.2,
    npsCount30d: 19,
    errorsOpen: 0,
  },
  topJobs: [{ title: 'Maraîcher·ère bio', count: 17 }],
  funnel: [
    { label: 'Questionnaires soumis', value: 67 },
    { label: 'Opt-in confirmés', value: 48 },
  ],
  leads: [
    {
      kind: 'advisor',
      email: 'a@example.org',
      statut: 'nouveau',
      createdAt: '2026-06-04T09:00:00.000Z',
    },
  ],
  leadsTotal: 23,
}

const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

afterEach(() => {
  vi.useRealTimers()
})

describe('useAdminMetrics — états', () => {
  it('ok : payload valide → data renseignée, status ok', async () => {
    const fetchFn: FetchLike = vi.fn(async () => jsonResponse(validMetrics))
    const m = useAdminMetrics('secret', { fetchFn, refreshMs: 0 })
    await m.refresh()
    expect(m.status.value).toBe('ok')
    expect(m.data.value?.kpis.diagnosticsCompleted).toBe(42)
    expect(m.errorMessage.value).toBeNull()
  })

  it('unauthorized : 403 serveur → status unauthorized, data null', async () => {
    const fetchFn: FetchLike = vi.fn(async () => jsonResponse({ message: 'nope' }, 403))
    const m = useAdminMetrics('mauvaise-cle', { fetchFn, refreshMs: 0 })
    await m.refresh()
    expect(m.status.value).toBe('unauthorized')
    expect(m.data.value).toBeNull()
  })

  it('unauthorized : clé vide → pas d’appel réseau du tout', async () => {
    const fetchFn = vi.fn<FetchLike>()
    const m = useAdminMetrics('', { fetchFn, refreshMs: 0 })
    await m.refresh()
    expect(m.status.value).toBe('unauthorized')
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('error : 5xx → status error + message HTTP', async () => {
    const fetchFn: FetchLike = vi.fn(async () => jsonResponse({}, 502))
    const m = useAdminMetrics('secret', { fetchFn, refreshMs: 0 })
    await m.refresh()
    expect(m.status.value).toBe('error')
    expect(m.errorMessage.value).toBe('HTTP 502')
  })

  it('error : payload hors contrat Zod → réponse invalide', async () => {
    const fetchFn: FetchLike = vi.fn(async () => jsonResponse({ pas: 'le bon contrat' }))
    const m = useAdminMetrics('secret', { fetchFn, refreshMs: 0 })
    await m.refresh()
    expect(m.status.value).toBe('error')
    expect(m.errorMessage.value).toBe('Réponse invalide du serveur.')
  })

  it('error : exception réseau → message de l’erreur', async () => {
    const fetchFn: FetchLike = vi.fn(async () => {
      throw new Error('boom réseau')
    })
    const m = useAdminMetrics('secret', { fetchFn, refreshMs: 0 })
    await m.refresh()
    expect(m.status.value).toBe('error')
    expect(m.errorMessage.value).toBe('boom réseau')
  })

  it('stale-friendly : un refresh en échec APRÈS un succès garde data', async () => {
    let calls = 0
    const fetchFn: FetchLike = vi.fn(async () =>
      ++calls === 1 ? jsonResponse(validMetrics) : jsonResponse({}, 502),
    )
    const m = useAdminMetrics('secret', { fetchFn, refreshMs: 0 })
    await m.refresh()
    expect(m.status.value).toBe('ok')
    await m.refresh()
    expect(m.status.value).toBe('error')
    // Les chiffres restent affichables (stale) malgré l'erreur.
    expect(m.data.value?.kpis.sessionsStarted).toBe(67)
  })
})

describe('useAdminMetrics — auto-refresh', () => {
  it('start() programme un refresh toutes les 60 s, stop() le coupe', async () => {
    vi.useFakeTimers()
    const fetchFn: FetchLike = vi.fn(async () => jsonResponse(validMetrics))
    const m = useAdminMetrics('secret', { fetchFn }) // défaut 60 000 ms

    await m.start()
    expect(fetchFn).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(60_000)
    expect(fetchFn).toHaveBeenCalledTimes(2)

    await vi.advanceTimersByTimeAsync(60_000)
    expect(fetchFn).toHaveBeenCalledTimes(3)

    m.stop()
    await vi.advanceTimersByTimeAsync(180_000)
    expect(fetchFn).toHaveBeenCalledTimes(3)
  })

  it('start() sur clé invalide (403) ne programme PAS de boucle', async () => {
    vi.useFakeTimers()
    const fetchFn: FetchLike = vi.fn(async () => jsonResponse({}, 403))
    const m = useAdminMetrics('mauvaise-cle', { fetchFn })

    await m.start()
    expect(fetchFn).toHaveBeenCalledTimes(1)

    await vi.advanceTimersByTimeAsync(600_000)
    expect(fetchFn).toHaveBeenCalledTimes(1) // pas de martèlement du serveur
  })

  it('refreshMs configurable (ex. 5 s)', async () => {
    vi.useFakeTimers()
    const fetchFn: FetchLike = vi.fn(async () => jsonResponse(validMetrics))
    const m = useAdminMetrics('secret', { fetchFn, refreshMs: 5_000 })

    await m.start()
    await vi.advanceTimersByTimeAsync(5_000)
    expect(fetchFn).toHaveBeenCalledTimes(2)
    m.stop()
  })
})
