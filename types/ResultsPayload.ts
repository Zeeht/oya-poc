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

/** Une action concrète du plan 90 jours (V2.1). */
export interface ActionItem {
  label: string
}

/**
 * Une étape du plan d'action 90 jours (V2.1) — 6 phases de 2 semaines.
 * `weekRange` est un libellé libre (« Semaines 1-2 ») : le front l'affiche tel quel.
 */
export interface ActionPlanWeek {
  weekRange: string
  focus: string
  actions: ActionItem[]
}

export interface ResultsPayload {
  /** ISO 8601 — date de génération du diagnostic */
  generatedAt: string
  filters: ResultsFilter[]
  metiers: [MetierResult, MetierResult, MetierResult]
  /** Narration Claude (markdown light, optionnelle V1) */
  narration?: string
  /**
   * Plan d'action 90 jours (V2.1, optionnel — rétrocompatible).
   * Si absent du payload (cas W3 actuel), le front le dérive de façon
   * déterministe depuis le top 3 (`services/actionPlan.ts`). Si W3 l'envoie
   * un jour, il prend le dessus.
   */
  actionPlan?: ActionPlanWeek[]
}
