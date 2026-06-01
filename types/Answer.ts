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

/** Payload envoyé à n8n WF2 — voir `services/schemas.ts` pour la validation Zod. */
export interface SubmitPayload {
  idSession: string
  email: string
  reponses: AnswersMap
}
