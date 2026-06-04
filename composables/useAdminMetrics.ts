/**
 * useAdminMetrics — fetch des KPI admin via `GET /api/admin/metrics` (V4.3).
 *
 * - DI : `fetchFn` injectable (Vitest sans réseau), défaut `globalThis.fetch`.
 * - Auth : la clé (`?key=xxx` de la page admin) part en header `x-admin-key` ;
 *   un 403 bascule l'état sur `unauthorized` (page « accès refusé »).
 * - Auto-refresh : toutes les 60 s (configurable), démarré par `start()`,
 *   arrêté par `stop()` (à appeler sur `onUnmounted` — le composable ne
 *   s'auto-enregistre pas pour rester testable hors composant).
 * - États (plan §9 V4.3) : 'loading' | 'ok' | 'error' | 'unauthorized'.
 *   Un refresh qui échoue APRÈS un premier succès conserve `data` (affichage
 *   stale + bandeau erreur) — Boris garde ses chiffres sous les yeux.
 */
import { ref } from 'vue'
import { adminMetricsSchema, type AdminMetrics } from '~/services/schemas'

export type AdminMetricsStatus = 'loading' | 'ok' | 'error' | 'unauthorized'

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

export interface UseAdminMetricsOptions {
  /** Injectable pour les tests. Défaut : fetch global. */
  fetchFn?: FetchLike
  /** Intervalle d'auto-refresh en ms. Défaut : 60 000. 0 = désactivé. */
  refreshMs?: number
}

export const useAdminMetrics = (adminKey: string, options: UseAdminMetricsOptions = {}) => {
  const fetchFn: FetchLike = options.fetchFn ?? ((input, init) => globalThis.fetch(input, init))
  const refreshMs = options.refreshMs ?? 60_000

  const status = ref<AdminMetricsStatus>('loading')
  const data = ref<AdminMetrics | null>(null)
  const errorMessage = ref<string | null>(null)

  let timer: ReturnType<typeof setInterval> | null = null

  const refresh = async (): Promise<void> => {
    // Pas de clé → inutile d'appeler le serveur, il répondra 403.
    if (!adminKey) {
      status.value = 'unauthorized'
      return
    }
    // Premier chargement seulement : les refreshs suivants restent silencieux
    // (pas de flash 'loading' toutes les 60 s).
    if (data.value === null) status.value = 'loading'
    errorMessage.value = null

    try {
      const res = await fetchFn('/api/admin/metrics', {
        method: 'GET',
        headers: { Accept: 'application/json', 'x-admin-key': adminKey },
      })

      if (res.status === 403) {
        status.value = 'unauthorized'
        data.value = null
        stop() // clé invalide : inutile de réessayer en boucle
        return
      }
      if (!res.ok) {
        status.value = 'error'
        errorMessage.value = `HTTP ${res.status}`
        return
      }

      const json: unknown = await res.json()
      const parsed = adminMetricsSchema.safeParse(json)
      if (!parsed.success) {
        status.value = 'error'
        errorMessage.value = 'Réponse invalide du serveur.'
        return
      }
      data.value = parsed.data
      status.value = 'ok'
    } catch (err) {
      status.value = 'error'
      errorMessage.value = err instanceof Error ? err.message : 'Erreur réseau'
    }
  }

  /** Premier fetch + démarrage de l'auto-refresh. Idempotent. */
  const start = async (): Promise<void> => {
    await refresh()
    if (refreshMs > 0 && timer === null && status.value !== 'unauthorized') {
      timer = setInterval(() => void refresh(), refreshMs)
    }
  }

  /** Coupe l'auto-refresh (à appeler dans `onUnmounted`). Idempotent. */
  const stop = (): void => {
    if (timer !== null) {
      clearInterval(timer)
      timer = null
    }
  }

  return { status, data, errorMessage, refresh, start, stop }
}
