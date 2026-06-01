/**
 * Modèle des résultats retournés par n8n WF3 (GET /oya/results?token=...).
 * Le scoring 40/40/20 et la narration Claude vivent côté n8n — le front se
 * contente d'afficher.
 */

import type { JobMarketStatus } from './Job'

/** Filtre éliminatoire ou contrainte affichée en haut des résultats */
export type ResultsFilter = string

export type MetierIconKind = 'project' | 'network' | 'kitchen' | 'field' | 'logistic'

export interface MetierResult {
  rank: 1 | 2 | 3
  /** Score de correspondance 0–100 (entier) */
  score: number
  title: string
  family: string
  iconKind: MetierIconKind
  market: {
    kind: JobMarketStatus
    label: string
  }
  description: string
  /** Compétences déjà acquises pertinentes pour ce métier */
  strengths: string[]
  /** Compétences à acquérir pour ce métier */
  gaps: string[]
  formationsHint: string
}

export interface ResultsPayload {
  /** ISO 8601 — date de génération du diagnostic */
  generatedAt: string
  filters: ResultsFilter[]
  metiers: [MetierResult, MetierResult, MetierResult]
  /** Narration Claude (markdown light, optionnelle V1) */
  narration?: string
}
