/**
 * POST /api/submit — proxy vers n8n WF2 (parcours questionnaire).
 *
 * Validation Zod côté serveur AVANT relais (cf. règle 4.5 README handoff —
 * ne pas faire confiance au client). Si `useN8nMocks` est actif, on retourne
 * un token simulé sans appeler n8n.
 */
import { defineEventHandler, readBody, createError } from 'h3'
import { submitPayloadSchema } from '~/services/schemas'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = submitPayloadSchema.safeParse(body)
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

  // V0.3 — Filtre d'origine. En prod (mocks off), on n'accepte le submit que
  // depuis notre propre front : on compare l'`origin` (fallback `referer`) à
  // `frontBaseUrl`. En mode mock, on saute le filtre pour les tests locaux.
  // Couvre CE20.2 (connexions sécurisées entre composants).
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
    // Mode mock — pas d'appel réseau. On imite la VRAIE réponse de W1 :
    // { status, session_id, redirect } — aucun token (il part par email).
    return {
      status: 'ok',
      session_id: parsed.data.session_id,
      redirect: '/verifiez-email',
    }
  }

  // Relais vers n8n — la clé/URL ne fuit jamais côté client (runtimeConfig privé).
  const url = `${config.n8nWebhookBaseUrl}/oya-submit`
  try {
    // Écriture à effet de bord (crée un diagnostic + envoie l'email opt-in).
    // `timeout` borne l'attente (W1 inclut le LLM ; budget UX ~12s). On NE
    // retente QUE si la requête n'a jamais atteint n8n (RETRY_WRITE_SAFE) —
    // jamais sur timeout/5xx, pour ne pas créer de diagnostic/email en double.
    const upstream = await fetchWithRetry<{ status: 'ok'; token: string }>(
      url,
      {
        method: 'POST',
        body: parsed.data,
        headers: { 'X-OYA-Origin': config.public.frontBaseUrl },
        timeout: 11000,
      },
      RETRY_WRITE_SAFE,
    )
    return upstream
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
