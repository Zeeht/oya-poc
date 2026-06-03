/**
 * GET /api/purge?token=... — proxy vers n8n W5 (droit à l'oubli / désinscription).
 *
 * W5 est en GET (cliqué depuis un lien email) et renvoie un statut JSON
 * (`purged` | `error`). La page `/desinscription` consomme ce statut et affiche
 * le résultat — aucun JSON brut exposé à l'utilisateur.
 */
import { defineEventHandler, getQuery, createError } from 'h3'
import { z } from 'zod'

const querySchema = z.object({ token: z.string().uuid() })
const w5Schema = z.object({
  status: z.enum(['purged', 'error']),
  message: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const parsed = querySchema.safeParse(q)
  if (!parsed.success) {
    return { status: 'error' as const, message: 'Lien invalide.' }
  }

  const config = useRuntimeConfig(event)
  if (config.public.useN8nMocks) {
    return { status: 'purged' as const }
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-purge?token=${encodeURIComponent(parsed.data.token)}`
  try {
    // Anonymisation idempotente (rejouer = no-op) → retry réseau/timeout/5xx
    // (RETRY_READ) : on veut maximiser la réussite du droit à l'oubli.
    const upstream = await fetchWithRetry<unknown>(url, { method: 'GET', timeout: 8000 }, RETRY_READ)
    const valid = w5Schema.safeParse(upstream)
    if (!valid.success) {
      throw createError({ statusCode: 502, statusMessage: 'Réponse W5 invalide' })
    }
    return valid.data
  } catch (err) {
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur n8n',
    })
  }
})
