/**
 * Type Formation + repli statique pour la page `/formations`.
 *
 * La source de vérité est la table Airtable `Formations` (lue côté serveur par
 * `server/api/formations.get.ts`). Ce repli statique sert quand la clé Airtable
 * n'est pas configurée en local (démo POC) — il reflète les 9 formations
 * fictives créées dans la base.
 */
export interface Formation {
  id: string
  nom: string
  organisme: string
  format: string
  duree: string
  niveau: number | null
  description: string
  lien: string
}

export const STATIC_FORMATIONS: Formation[] = [
  {
    id: 'agroecologie',
    nom: 'Conseiller·ère en agroécologie — parcours certifiant',
    organisme: 'OYA Académie',
    format: 'Hybride',
    duree: '120h sur 4 mois',
    niveau: 2,
    description:
      "Diagnostic agroécologique, conseil technique aux exploitants et suivi des pratiques de transition. Alternance terrain et distanciel.",
    lien: 'https://oya.example/formations/agroecologie',
  },
  {
    id: 'maraichage',
    nom: 'Maraîchage agroécologique & agriculture urbaine',
    organisme: 'OYA Académie',
    format: 'Présentiel',
    duree: '6 semaines',
    niveau: 1,
    description:
      "Bases de la production maraîchère sur sol vivant, gestion d'une parcelle urbaine, vente en circuit court. Accessible sans prérequis.",
    lien: 'https://oya.example/formations/maraichage',
  },
  {
    id: 'transition-iaa',
    nom: 'Pilotage de la transition durable en IAA (ACV & reporting ESG)',
    organisme: 'OYA Pro',
    format: 'Distanciel',
    duree: '80h',
    niveau: 3,
    description:
      "Analyse de cycle de vie, écoconception produit et construction d'un reporting extra-financier en industrie agroalimentaire.",
    lien: 'https://oya.example/formations/transition-iaa',
  },
  {
    id: 'data-agro',
    nom: 'Data au service de la transition agri/agro',
    organisme: 'OYA Pro',
    format: 'Distanciel',
    duree: '60h',
    niveau: 3,
    description:
      'Collecte, analyse et visualisation de données agricoles et agroalimentaires pour piloter la performance environnementale.',
    lien: 'https://oya.example/formations/data-agro',
  },
  {
    id: 'logistique-circuits-courts',
    nom: 'Logistique & circuits courts alimentaires',
    organisme: 'OYA Académie',
    format: 'Hybride',
    duree: '5 jours',
    niveau: 2,
    description:
      'Organisation des flux, traçabilité, plateformes de distribution et approvisionnement local de proximité.',
    lien: 'https://oya.example/formations/logistique-circuits-courts',
  },
  {
    id: 'compostage',
    nom: 'Gestion du compostage & valorisation des biodéchets',
    organisme: 'OYA Académie',
    format: 'Présentiel',
    duree: '4 jours',
    niveau: 1,
    description:
      'Mise en œuvre et suivi de dispositifs de compostage collectif et industriel, valorisation des matières organiques.',
    lien: 'https://oya.example/formations/compostage',
  },
  {
    id: 'nutrition-durable',
    nom: 'Nutrition durable & accompagnement alimentaire',
    organisme: 'OYA Académie',
    format: 'Hybride',
    duree: '100h',
    niveau: 2,
    description:
      "Fondamentaux de la nutrition, conseil en alimentation durable et conception de programmes d'éducation alimentaire.",
    lien: 'https://oya.example/formations/nutrition-durable',
  },
  {
    id: 'restauration-collective',
    nom: 'Restauration collective durable & approvisionnement local',
    organisme: 'OYA Pro',
    format: 'Présentiel',
    duree: '3 jours',
    niveau: 2,
    description:
      'Élaboration de menus durables, loi EGalim, lutte anti-gaspillage et sourcing local en restauration collective.',
    lien: 'https://oya.example/formations/restauration-collective',
  },
  {
    id: 'projet-territorial',
    nom: 'Conduite de projet territorial de transition alimentaire',
    organisme: 'OYA Pro',
    format: 'Hybride',
    duree: '90h',
    niveau: 3,
    description:
      'Diagnostic territorial, montage de PAT (projets alimentaires territoriaux), animation multi-acteurs et stratégie RSE.',
    lien: 'https://oya.example/formations/projet-territorial',
  },
]
