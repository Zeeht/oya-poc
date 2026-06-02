/**
 * Modèle des réponses utilisateur côté front, avant envoi à n8n.
 *
 * - `single` → la valeur est l'`id` de l'option choisie
 * - `multi`  → la valeur est un tableau d'`id` d'options
 * - `scale`  → la valeur est un nombre (échelle 1..N) — pas utilisé en V1
 *
 * Persisté localement dans `localStorage` sous la clé `oya_answers_v1`
 * (cf. `composables/useAnswers.ts`) pour permettre « Sauvegarder et quitter ».
 */

export type AnswerValue = string | string[] | number

/** Map Question.id (number) → AnswerValue. Les ids manquantes = non répondue. */
export type AnswersMap = Record<number, AnswerValue>

/**
 * Une réponse atomique envoyée à n8n, telle que W1 la lit :
 * `ordre` = numéro de la question, `option_index` = position de l'option
 * choisie dans le tableau d'options de cette question (0-based).
 * Pour une question `multi`, on émet une entrée par option cochée.
 */
export interface ReponseItem {
  ordre: number
  option_index: number
}

/**
 * Payload envoyé à n8n W1 (webhook POST /oya-submit).
 * ⚠️ Le contrat est dicté par W1 (workflow testé) : `session_id`,
 * `reponses` en TABLEAU (pas une map), email au submit.
 * Voir `services/schemas.ts` pour la validation Zod et
 * `utils/buildSubmitPayload.ts` pour la transformation depuis l'AnswersMap.
 */
export interface SubmitPayload {
  session_id: string
  email: string
  consent: boolean
  timestamp_client: string
  reponses: ReponseItem[]
}
