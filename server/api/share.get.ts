/**
 * GET /api/share?token=... — variante PARTAGE de `results.get.ts` (V2.3).
 *
 * Sert la page publique read-only `/partage/[token]`. Même source (W3
 * `/oya-results`), mais le payload est **expurgé des données personnelles** :
 *   - `narration` retirée (texte personnalisé : situation, parcours) ;
 *   - `actionPlan` retiré (dérivé du profil individuel).
 * Restent : filtres (contraintes anonymes) + les 3 métiers (titres, scores,
 * points forts/gaps — anonymes, c'est l'objet du partage).
 *
 * Sécurité (POC) : le token UUID v4 non guessable fait office d'accès ;
 * mêmes statuts métier que results (400/403/404/410/502).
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
    // Mode mock — fixture expurgée (mêmes règles qu'en réel).
    return { ...mockResultsPayload, narration: undefined, actionPlan: undefined }
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-results?token=${encodeURIComponent(parsed.data.token)}`

  let upstream: unknown
  try {
    // Lecture idempotente → RETRY_READ (jamais de retry sur 4xx métier).
    upstream = await fetchWithRetry<unknown>(url, { method: 'GET', timeout: 8000 }, RETRY_READ)
  } catch (err: unknown) {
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

  // Adaptation W3 → contrat front, SANS narration ni actionPlan (données perso).
  const sharePayload = {
    generatedAt: w3.data.generatedAt,
    filters: w3.data.filters,
    metiers: w3.data.metiers.map((m) => ({
      ...m,
      iconKind: familyToIcon(m.family),
      strengths: m.strengths ?? [],
    })),
  }

  const valid = resultsPayloadSchema.safeParse(sharePayload)
  if (!valid.success) {
    throw createError({ statusCode: 502, statusMessage: 'Adaptation partage invalide' })
  }
  return valid.data
})
