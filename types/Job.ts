/**
 * Modèle de métier issue de la table Airtable `Jobs`.
 * 15 métiers POC (sur 80 disponibles), sélection densité données +
 * représentativité 8 blocs thématiques validée session 23/04/2026.
 */

export type JobMarketStatus = 'tension' | 'growth' | 'emerging' | 'stable'

/** Niveau de qualification : 0 (CAP) → 3 (Bac+5) */
export type JobQualifLevel = 0 | 1 | 2 | 3

export interface Job {
  nomMetier: string
  bloc: string
  statutMarche: JobMarketStatus
  niveauQualif: JobQualifLevel
  description: string
}

/**
 * Mapping job ↔ skill avec poids et niveau requis.
 * Pondérations 1–5, niveau requis 0–3. Source : table `JobSkills` Airtable.
 */
export interface JobSkill {
  job: string // FK Jobs.nom_metier
  skill: string // FK Skills.id_tag
  poids: 1 | 2 | 3 | 4 | 5
  niveauRequis: 0 | 1 | 2 | 3
}
