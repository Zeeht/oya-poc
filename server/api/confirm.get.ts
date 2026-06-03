/**
 * GET /api/confirm?token=... — proxy vers n8n W4 (confirmation opt-in).
 *
 * W4 renvoie un statut JSON (`confirmed` | `expired` | `invalid`) ; c'est le
 * front (`pages/confirmation.vue`) qui redirige ensuite — plus aucun redirect
 * côté n8n (fiable quelle que soit la version de n8n).
 */
import { defineEventHandler, getQuery, createError } from 'h3'
import { z } from 'zod'
import { confirmResponseSchema } from '~/services/schemas'

const querySchema = z.object({ token: z.string().uuid() })

export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const parsed = querySchema.safeParse(q)
  if (!parsed.success) {
    // Token absent / malformé → invalide (le front enverra vers /lien-invalide).
    return { status: 'invalid' as const }
  }

  const config = useRuntimeConfig(event)

  if (config.public.useN8nMocks) {
    return { status: 'confirmed' as const }
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-confirm?token=${encodeURIComponent(parsed.data.token)}`
  try {
    // GET mais à effets de bord (W4 crée le lead `questionnaire` + envoie l'email
    // résultats). Donc retry conservateur (RETRY_WRITE_SAFE) : on ne rejoue que si
    // la connexion n'a jamais été établie, jamais sur timeout → pas de double email.
    const upstream = await fetchWithRetry<unknown>(
      url,
      { method: 'GET', timeout: 8000 },
      RETRY_WRITE_SAFE,
    )
    const valid = confirmResponseSchema.safeParse(upstream)
    if (!valid.success) {
      throw createError({ statusCode: 502, statusMessage: 'Réponse W4 invalide' })
    }
    return valid.data
  } catch (err) {
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur n8n',
    })
  }
})
