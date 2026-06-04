/**
 * Fixture résultats — partagée entre le mock serveur (`server/api/results.get.ts`)
 * et la page E5 (`pages/resultats.vue`).
 *
 * ⚠️ Vit dans `services/` (et non `server/`) : une page Vue ne peut PAS importer
 * depuis `server/` (Vite l'interdit). Le mock serveur ré-exporte ce module.
 *
 * V2.1 : `actionPlan` est dérivé des métiers via `buildActionPlan` (même
 * chemin de code que le mode réel → la démo mock exerce le vrai générateur).
 */
import type { MetierResult, ResultsPayload } from '~/types'
import { buildActionPlan } from '~/services/actionPlan'

const mockMetiers: [MetierResult, MetierResult, MetierResult] = [
  {
    rank: 1,
    score: 87,
    title: 'CHARGÉ·E DE PROJET ALIMENTATION DURABLE',
    family: 'Coordination & développement de projets',
    iconKind: 'project',
    market: {
      kind: 'tension',
      label: 'Métier en forte tension — beaucoup de recrutements',
    },
    description:
      "Ce métier correspond bien à votre expérience en gestion et votre attrait pour le terrain. Il combine un travail mixte bureau / terrain, des missions de pilotage de projets territoriaux, et une vraie marge d'autonomie — compatible avec votre contrainte de mobilité régionale.",
    strengths: [
      "Gestion de projet et coordination d'équipes",
      'Aisance relationnelle et animation de réunions',
      'Connaissance des enjeux de transition écologique',
    ],
    gaps: [
      'Spécificités de la filière agricole et alimentaire',
      'Montage de dossiers de financement public (LEADER, PAT)',
    ],
    // Même sémantique que le réel (W3) : liste « Nom (Organisme) · … »
    formationsHint:
      'Conduite de projet territorial de transition alimentaire (OYA Pro) · Data au service de la transition agri/agro (OYA Pro)',
  },
  {
    rank: 2,
    score: 79,
    title: 'ANIMATEUR·RICE DE RÉSEAU ALIMENTAIRE',
    family: 'Animation territoriale & pédagogie',
    iconKind: 'network',
    market: { kind: 'growth', label: 'Métier en croissance' },
    description:
      "Métier de terrain qui valorise votre goût pour le contact humain et la transmission. Vous accompagneriez producteurs, restaurateurs et collectivités autour d'un projet alimentaire commun. Travail principalement régional, peu d'astreintes physiques lourdes.",
    strengths: ['Animation de groupes et facilitation', 'Communication écrite et orale'],
    gaps: [
      'Connaissance des circuits courts et filières bio',
      "Outils d'animation collective (forum ouvert, world café)",
      "Bases en sociologie de l'alimentation",
    ],
    formationsHint:
      'Nutrition durable & accompagnement alimentaire (OYA Académie) · Logistique & circuits courts alimentaires (OYA Académie)',
  },
  {
    rank: 3,
    score: 72,
    title: 'RESPONSABLE RESTAURATION COLLECTIVE DURABLE',
    family: 'Restauration & approvisionnement',
    iconKind: 'kitchen',
    market: { kind: 'emerging', label: 'Métier émergent' },
    description:
      "Pilotage d'une cuisine collective (cantine scolaire, hôpital, entreprise) avec un cap durable : approvisionnement local, réduction du gaspillage, menus végétaux. Poste de cadre, en bureau et sur le terrain, avec des équipes à manager.",
    strengths: ["Management d'équipe", 'Gestion budgétaire'],
    gaps: [
      'Réglementation HACCP et hygiène alimentaire',
      'Loi EGalim et marchés publics responsables',
      'Diététique et équilibre nutritionnel',
    ],
    formationsHint:
      'Restauration collective durable & approvisionnement local (OYA Pro)',
  },
]

export const mockResultsPayload: ResultsPayload = {
  generatedAt: new Date().toISOString(),
  filters: ['Sans pénibilité physique', 'Île-de-France', 'Rémunération SMIC+'],
  narration:
    "# Votre parcours vers la transition alimentaire\n\nVotre profil révèle un vrai goût pour la coordination et le terrain, doublé d'une sensibilité forte aux enjeux de transition. C'est une combinaison précieuse : elle ouvre des métiers où l'on relie les gens, les territoires et les pratiques alimentaires de demain.\n\n---\n\n## **1. Chargé·e de projet alimentation durable**\n\n**Correspondance : très forte.** Ce métier valorise votre expérience en gestion et votre attrait pour le terrain, avec une vraie marge d'autonomie.\n\n## **2. Animateur·rice de réseau alimentaire**\n\n**Correspondance : forte.** Un métier de contact humain et de transmission, principalement régional.\n\n## **À explorer sans tarder**\n\nCes trois pistes partent toutes de vos acquis. Prenez le temps de les explorer sans pression : une reconversion réussie, c'est d'abord un chemin qui vous ressemble.",
  metiers: mockMetiers,
  actionPlan: buildActionPlan(mockMetiers),
}
