/**
 * GET /api/results?token=... — proxy + adaptateur W3 → contrat front (E5).
 *
 * W3 renvoie le contrat « riche » SANS `iconKind` (donnée de présentation).
 * Ce handler :
 *   1. valide le payload W3 (`w3ResultsSchema`),
 *   2. dérive `iconKind` depuis `family` et normalise `strengths`,
 *   3. revalide contre le contrat front (`resultsPayloadSchema`).
 *
 * Statuts métier propagés depuis n8n :
 *   - 200 : résultats · 403 : opt-in non confirmé · 404 : token inconnu / pas de résultat
 *   - 410 : lien expiré (si W3 l'émet)
 */
import { defineEventHandler, getQuery, createError } from 'h3'
import { z } from 'zod'
import { resultsPayloadSchema, w3ResultsSchema } from '~/services/schemas'
import { familyToIcon } from '~/utils/familyToIcon'
import { mockResultsPayload } from './_mocks/results'

const querySchema = z.object({ token: z.string().uuid() })

export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const parsed = querySchema.safeParse(q)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Token requis (UUID v4)' })
  }

  const config = useRuntimeConfig(event)

  if (config.public.useN8nMocks) {
    // Mode mock — toujours OK quand le token est syntaxiquement valide.
    return mockResultsPayload
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-results?token=${encodeURIComponent(parsed.data.token)}`

  let upstream: unknown
  try {
    // Lecture idempotente → retry réseau/timeout/5xx (RETRY_READ). Les 4xx
    // métier (403/404/410) ne sont PAS retentés et tombent dans le catch.
    upstream = await fetchWithRetry<unknown>(url, { method: 'GET', timeout: 8000 }, RETRY_READ)
  } catch (err: unknown) {
    // Propager le statut métier de n8n (403/404/410) pour que le front branche.
    const status =
      (err as { statusCode?: number; response?: { status?: number } })?.statusCode ??
      (err as { response?: { status?: number } })?.response?.status
    if (typeof status === 'number' && status >= 400 && status < 500) {
      throw createError({ statusCode: status, statusMessage: 'Résultat indisponible' })
    }
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur n8n',
    })
  }

  const w3 = w3ResultsSchema.safeParse(upstream)
  if (!w3.success) {
    throw createError({ statusCode: 502, statusMessage: 'Réponse W3 invalide' })
  }

  // Adaptation W3 → contrat front : injection de iconKind + strengths par défaut.
  const frontPayload = {
    generatedAt: w3.data.generatedAt,
    filters: w3.data.filters,
    narration: w3.data.narration,
    // V2.1 — relayé si W3 l'envoie un jour ; sinon dérivé côté front.
    actionPlan: w3.data.actionPlan,
    metiers: w3.data.metiers.map((m) => ({
      ...m,
      iconKind: familyToIcon(m.family),
      strengths: m.strengths ?? [],
    })),
  }

  const valid = resultsPayloadSchema.safeParse(frontPayload)
  if (!valid.success) {
    throw createError({ statusCode: 502, statusMessage: 'Adaptation résultats invalide' })
  }
  return valid.data
})
