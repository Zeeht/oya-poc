/**
 * POST /api/lead — capture d'un lead depuis les CTA (conseiller, Cols Verts,
 * formations, capture email anticipée). En mock, on confirme sans appel réseau.
 * En prod, on relaie vers n8n `/oya-lead`. La clé/URL n8n ne fuit jamais côté
 * client (runtimeConfig privé). CE19.1 (règle métier paramétrée).
 */
import { defineEventHandler, readBody, createError } from 'h3'
import { leadPayloadSchema } from '~/services/schemas'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = leadPayloadSchema.safeParse(body)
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
    return { ok: true }
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-lead`
  try {
    return await $fetch<{ ok: true }>(url, {
      method: 'POST',
      body: parsed.data,
      headers: { 'X-OYA-Origin': config.public.frontBaseUrl },
    })
  } catch (err) {
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur n8n',
    })
  }
})
