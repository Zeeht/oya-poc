/**
 * GET /api/results?token=... — proxy vers n8n WF3.
 * Statuts métier (cf. specs Notion WF3) :
 *   - 200 : résultats (ResultsPayload validé Zod)
 *   - 403 : opt-in pas confirmé
 *   - 404 : token inconnu
 *   - 410 : lien expiré (purge_date dépassée)
 */
import { defineEventHandler, getQuery, createError, sendError } from 'h3'
import { z } from 'zod'
import { resultsPayloadSchema } from '~/services/schemas'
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

  const url = `${config.n8nWebhookBaseUrl}/oya/results?token=${encodeURIComponent(parsed.data.token)}`
  try {
    const upstream = await $fetch<unknown>(url, {
      method: 'GET',
      // n8n peut renvoyer 403/404/410 avec body — on les laisse remonter
      ignoreResponseError: true,
    })
    const valid = resultsPayloadSchema.safeParse(upstream)
    if (!valid.success) {
      throw createError({ statusCode: 502, statusMessage: 'Réponse n8n invalide' })
    }
    return valid.data
  } catch (err) {
    if (err instanceof Error && 'statusCode' in err) {
      return sendError(event, err as Parameters<typeof sendError>[1])
    }
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur n8n',
    })
  }
})
