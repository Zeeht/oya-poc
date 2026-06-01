/**
 * Modèle de tag (compétence) issue de la table Airtable `Skills`.
 * 35 tags canoniques validés Phase 1 : 22 hard (H01–H22), 7 soft (S01–S07),
 * 6 mad (M01–M06). Cf. Notion — Livrables techniques Phase 1, section 5.
 */

export type SkillType = 'hard' | 'soft' | 'mad'

export interface Skill {
  /** Identifiant canonique, ex : T-H01 */
  idTag: string
  nom: string
  type: SkillType
  domaine: string
}
