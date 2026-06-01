/**
 * Personas de test (Phase 1 — 6 personas validés).
 * Utilisés pour seeder les fixtures du mode mock et pour les tests E2E.
 * Cf. Notion — Livrables techniques Phase 1, section 4.
 */

import type { AnswersMap } from './Answer'

export interface Persona {
  id: string
  label: string
  description: string
  /** Réponses simulées du persona — clés = Question.id */
  reponses: AnswersMap
  /** Top 1 attendu (validation simulation Phase 1) */
  expectedTopOne: string
  expectedScore: number
}
