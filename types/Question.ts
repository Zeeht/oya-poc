/**
 * Modèle de question issue de la table Airtable `Questions`.
 *
 * Le schéma Airtable (cf. Notion — Schéma ER) stocke `options` comme JSON et
 * `tags_actives` comme lien vers Skills. Le front en garde une représentation
 * dénormalisée pratique pour le rendu (icône Lucide-like, regroupement par
 * section). La résolution des tags est faite côté n8n (WF2), jamais ici.
 */

export type QuestionSection =
  | 'Votre situation'
  | 'Votre profil'
  | 'Votre projet'
  | 'Vos contraintes'

export type QuestionType = 'single' | 'multi' | 'scale'

/**
 * Identifiant d'icône Lucide-like (cf. `utils/icons.ts`). On stocke un nom
 * plutôt qu'un component pour rester sérialisable côté Airtable.
 */
export type QuestionIconKind = string

export interface QuestionOption {
  /** Identifiant stable, utilisé comme clé dans le payload soumis à n8n */
  id: string
  label: string
  iconKind: QuestionIconKind
  /**
   * Si `true`, sélectionner cette option déselectionne toutes les autres
   * (cas « Aucune de ces compétences »). Inversement, sélectionner une autre
   * option déselectionne les exclusives.
   */
  exclusive?: boolean
}

export interface Question {
  /** Identifiant stable côté Airtable (autonumber) */
  id: number
  /** Position dans le questionnaire (1..N) */
  ordre: number
  section: QuestionSection
  type: QuestionType
  title: string
  /** Optionnel — précisions sous le titre (« Plusieurs réponses possibles. ») */
  hint?: string
  /** Min de sélections pour valider (multi). Défaut implicite : 1 */
  minSelect?: number
  /** Max de sélections autorisées (multi). Si absent, pas de cap */
  maxSelect?: number
  options: QuestionOption[]
  /**
   * Si présent, affiché comme overlay narratif après validation de la question
   * (transitions Q2/Q5/Q8 dans le bundle). Le front n'envoie jamais cette
   * chaîne à n8n — c'est purement UX.
   */
  transitionAfter?: string
}
