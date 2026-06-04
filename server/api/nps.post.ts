/**
 * POST /api/nps — enregistre un retour de satisfaction (NPS) depuis la page
 * résultats. En mock, confirme sans appel réseau. En prod, relaie vers n8n
 * `/oya-nps` (W10). La clé/URL n8n ne fuit jamais côté client (runtimeConfig
 * privé). Filtre d'origine comme /api/submit. CE20.2 / CE19.1.
 */
import { defineEventHandler, readBody, createError } from 'h3'
import { npsPayloadSchema } from '~/services/schemas'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = npsPayloadSchema.safeParse(body)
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

  // Filtre d'origine en prod (mocks off) : on n'accepte le POST que depuis
  // notre propre front (origin/referer === frontBaseUrl). CE20.2.
  if (!config.public.useN8nMocks) {
    const headers = event.node.req.headers
    const origin =
      (headers.origin as string | undefined) ?? (headers.referer as string | undefined) ?? ''
    if (!origin || !origin.startsWith(config.public.frontBaseUrl)) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Forbidden',
        data: { status: 'error', message: 'Origine non autorisée' },
      })
    }
  }

  if (config.public.useN8nMocks) {
    return { ok: true }
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-nps`
  try {
    // Écriture (crée un retour NPS). Retry « connexion jamais établie » seulement
    // (RETRY_WRITE_SAFE) → pas de double enregistrement sur timeout/5xx.
    return await fetchWithRetry<{ ok: true }>(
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
      statusMessage: 'Bad Gateway',
      data: {
        status: 'error',
        message: err instanceof Error ? err.message : 'Erreur n8n',
      },
    })
  }
})
