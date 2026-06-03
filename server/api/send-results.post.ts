/**
 * POST /api/send-results — proxy vers n8n W8 (envoi des résultats par email
 * à la demande, depuis la section dédiée de la page résultats).
 *
 * Body : { token (uuid), email }. En mock, on simule l'envoi.
 */
import { defineEventHandler, readBody, createError } from 'h3'
import { sendResultsPayloadSchema } from '~/services/schemas'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = sendResultsPayloadSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      data: {
        status: 'error',
        message: parsed.error.issues.map((i) => i.message).join(', '),
      },
    })
  }

  const config = useRuntimeConfig(event)

  if (config.public.useN8nMocks) {
    return { status: 'sent' }
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-send-results`
  try {
    // Écriture (envoie un email). Retry uniquement « connexion jamais établie »
    // (RETRY_WRITE_SAFE) pour éviter un double envoi sur timeout/5xx.
    return await fetchWithRetry<{ status: 'sent' }>(
      url,
      {
        method: 'POST',
        body: parsed.data,
        headers: { 'X-OYA-Origin': config.public.frontBaseUrl },
        timeout: 8000,
      },
      RETRY_WRITE_SAFE,
    )
  } catch (err) {
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur n8n',
    })
  }
})
