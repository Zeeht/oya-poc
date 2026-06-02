/**
 * POST /api/purge — proxy vers n8n WF5 (droit à l'oubli).
 * Le front doit afficher une confirmation utilisateur AVANT d'appeler cet
 * endpoint (l'opération est irréversible côté n8n).
 */
import { defineEventHandler, readBody, createError } from 'h3'
import { purgePayloadSchema } from '~/services/schemas'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = purgePayloadSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Token requis' })
  }

  const config = useRuntimeConfig(event)

  if (config.public.useN8nMocks) {
    return { status: 'deleted' }
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-purge`
  try {
    return await $fetch<{ status: 'deleted' }>(url, {
      method: 'POST',
      body: parsed.data,
    })
  } catch (err) {
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur n8n',
    })
  }
})
