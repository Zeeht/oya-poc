/**
 * Traducteur AnswersMap (modèle front) → payload W1 (modèle n8n).
 *
 * Le front identifie les réponses par `id` d'option (string) ; W1 attend
 * `option_index` (position 0-based de l'option dans la question). Ce module
 * fait le pont, en s'appuyant sur l'ordre des options déclaré dans `QUESTIONS`.
 *
 * ⚠️ COUPLAGE D'ORDRE : `option_index` n'a de sens que si l'ordre des options
 * du front est IDENTIQUE à celui d'Airtable (que W1 relit pour résoudre les
 * tags). Tant que les questions sont statiques, garder cet ordre synchronisé
 * avec Airtable. La parade définitive est de servir les questions depuis WF1
 * (même source ordonnée des deux côtés) — cf. Journal de décision.
 */
import type { AnswersMap, Question, ReponseItem, SubmitPayload } from '~/types'

/**
 * Construit le tableau `reponses` attendu par W1 à partir des réponses front.
 * - `single` → 1 entrée
 * - `multi`  → 1 entrée par option cochée
 * - `scale`  → la valeur numérique est utilisée telle quelle comme option_index
 * Les questions sans réponse sont ignorées ; les ids d'option inconnus aussi.
 */
export const buildReponses = (answers: AnswersMap, questions: Question[]): ReponseItem[] => {
  const items: ReponseItem[] = []

  for (const question of questions) {
    const value = answers[question.id]
    if (value === undefined || value === null) continue

    const indexOfOption = (optionId: string): number =>
      question.options.findIndex((o) => o.id === optionId)

    if (typeof value === 'number') {
      // Échelle : la valeur EST déjà l'index (non utilisé en V1, géré par sécurité).
      items.push({ ordre: question.ordre, option_index: value })
      continue
    }

    const ids = Array.isArray(value) ? value : [value]
    for (const id of ids) {
      const idx = indexOfOption(id)
      if (idx >= 0) items.push({ ordre: question.ordre, option_index: idx })
    }
  }

  return items
}

/**
 * Assemble le payload complet conforme à `submitPayloadSchema`.
 * `consent` est vrai dès lors que l'utilisateur a franchi les cases RGPD
 * obligatoires (gate du parcours) ; W1 (re)positionne statut_consent='pending'.
 */
export const buildSubmitPayload = (params: {
  answers: AnswersMap
  questions: Question[]
  sessionId: string
  email: string
  consent?: boolean
}): SubmitPayload => ({
  session_id: params.sessionId,
  email: params.email,
  consent: params.consent ?? true,
  timestamp_client: new Date().toISOString(),
  reponses: buildReponses(params.answers, params.questions),
})
