/**
 * GET /api/questions — proxy vers n8n WF1 (`/oya-questions`).
 *
 * Airtable est la source de vérité du CONTENU et de l'ORDRE des questions
 * (Décision B). Le front consomme ce endpoint puis ré-enrichit l'habillage
 * (iconKind/section) en local par jointure sur `ordre`
 * (cf. `composables/useQuestions.ts`).
 *
 * En mode mock, on renvoie les questions statiques projetées dans le contrat
 * WF1 (mêmes champs), pour que le parcours fonctionne sans n8n branché.
 */
import { defineEventHandler, createError } from 'h3'
import { wf1QuestionsResponseSchema } from '~/services/schemas'
import { QUESTIONS } from '~/services/questions'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)

  if (config.public.useN8nMocks) {
    return {
      questions: QUESTIONS.map((q) => ({
        ordre: q.ordre,
        texte_question: q.title,
        type: q.type,
        options: q.options.map((o) => ({ label: o.label })),
      })),
    }
  }

  const url = `${config.n8nWebhookBaseUrl}/oya-questions`
  try {
    // Lecture idempotente → retry réseau/timeout/5xx (RETRY_READ).
    const upstream = await fetchWithRetry<unknown>(url, { method: 'GET', timeout: 8000 }, RETRY_READ)
    const valid = wf1QuestionsResponseSchema.safeParse(upstream)
    if (!valid.success) {
      throw createError({ statusCode: 502, statusMessage: 'Réponse WF1 invalide' })
    }
    return valid.data
  } catch (err) {
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur n8n',
    })
  }
})
