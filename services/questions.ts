/**
 * Questions du questionnaire — FALLBACK statique V2 (15 questions).
 *
 * FICHIER GÉNÉRÉ — NE PAS ÉDITER À LA MAIN.
 * Source : table Questions Airtable (base appxHIL8PRtrHEbD9), via W1bis.
 * Régénérer après toute modif du contenu des questions :
 *     node scripts/gen-questions-fallback.mjs            (depuis snapshot)
 *     W1BIS_URL=<url> node scripts/gen-questions-fallback.mjs   (live)
 * Vérifier la synchro :  node scripts/gen-questions-fallback.mjs --check
 *
 * L’habillage (icônes, sections, transitions, min/maxSelect, exclusive) est
 * défini dans le script, pas dans Airtable. min/maxSelect sont CRITIQUES :
 * W1bis ne les transmet pas, mergeQuestions (useQuestions.ts) les lit ici
 * PAR ordre. L’ordre des options = ordre Airtable (option_index).
 */
import type { Question } from '~/types'

export const QUESTIONS: Question[] = [
  {
    id: 1,
    ordre: 1,
    section: 'Votre situation',
    type: 'single',
    title: 'Où en êtes-vous dans votre parcours professionnel ?',
    options: [
      {
        id: 'reconversion',
        label: "Je suis en reconversion active, j'ai quitté (ou quitte bientôt) mon poste",
        iconKind: 'refresh',
      },
      {
        id: 'exploration',
        label: "Je suis en emploi et j'explore discrètement d'autres voies",
        iconKind: 'search',
      },
      { id: 'recherche', label: "Je suis en recherche d'emploi", iconKind: 'briefcase' },
      {
        id: 'creation',
        label: 'Je porte ou veux lancer un projet (création, association, ferme...)',
        iconKind: 'rocket',
      },
      {
        id: 'evolution',
        label: 'Je suis déjà dans le secteur alimentaire et je veux évoluer',
        iconKind: 'sprout',
      },
    ],
  },
  {
    id: 2,
    ordre: 2,
    section: 'Votre situation',
    type: 'single',
    title: "Dans quel grand domaine avez-vous surtout travaillé jusqu'ici ?",
    options: [
      {
        id: 'management',
        label: 'Management, coordination, gestion de projet, conseil',
        iconKind: 'users',
      },
      {
        id: 'technique',
        label: 'Technique, sciences, ingénierie, numérique, data',
        iconKind: 'monitor',
      },
      {
        id: 'commerce',
        label: 'Commerce, relation client, marketing, communication',
        iconKind: 'megaphone',
      },
      {
        id: 'operationnel',
        label: 'Opérationnel, terrain, production, logistique, artisanat',
        iconKind: 'tractor',
      },
      {
        id: 'social',
        label: 'Social, éducation, accompagnement, santé, formation',
        iconKind: 'heart',
      },
    ],
    transitionAfter:
      'Votre parcours est une vraie ressource — même hors du secteur alimentaire. On regarde maintenant votre profil.',
  },
  {
    id: 3,
    ordre: 3,
    section: 'Votre profil',
    type: 'single',
    title: 'Quel est votre niveau de formation ?',
    options: [
      { id: 'qualif0', label: 'Sans diplôme, CAP ou BEP', iconKind: 'fileMinus' },
      { id: 'qualif1', label: 'Bac, ou Bac+2 (BTS, DUT...)', iconKind: 'certificate' },
      { id: 'qualif2', label: 'Bac+3 (licence, BUT...)', iconKind: 'graduation' },
      { id: 'qualif3', label: 'Bac+4, Bac+5 ou plus', iconKind: 'cap' },
    ],
  },
  {
    id: 4,
    ordre: 4,
    section: 'Votre profil',
    type: 'single',
    title: 'Comment décrivez-vous votre expérience professionnelle ?',
    options: [
      {
        id: 'exp-debut',
        label: "Je débute ou je sors d'une formation (moins de 3 ans)",
        iconKind: 'sprout',
      },
      {
        id: 'exp-autonome',
        label: 'Je suis autonome et opérationnel·le dans mon domaine (3 à 8 ans)',
        iconKind: 'check',
      },
      {
        id: 'exp-manager',
        label: "J'ai managé des équipes ou piloté des projets (8 ans et plus)",
        iconKind: 'users',
      },
      {
        id: 'exp-mixte',
        label: "J'ai déjà changé de secteur — mon profil est mixte et construit",
        iconKind: 'shuffle',
      },
    ],
  },
  {
    id: 5,
    ordre: 5,
    section: 'Votre profil',
    type: 'single',
    title: "Dans votre travail, qu'est-ce qui vous décrit le mieux ?",
    options: [
      {
        id: 'posture-coord',
        label: "Je coordonne, j'organise, je fédère des équipes ou des acteurs",
        iconKind: 'users',
      },
      {
        id: 'posture-analyse',
        label: "J'analyse, je diagnostique, je résous des problèmes complexes",
        iconKind: 'target',
      },
      {
        id: 'posture-produit',
        label: "Je produis, je réalise — j'aime le concret et le résultat tangible",
        iconKind: 'hammer',
      },
      {
        id: 'posture-transmet',
        label: "J'enseigne, j'accompagne, je transmets à d'autres",
        iconKind: 'handshake',
      },
      {
        id: 'posture-convainc',
        label: 'Je convaincs, je développe des relations, je crée des opportunités',
        iconKind: 'megaphone',
      },
    ],
  },
  {
    id: 6,
    ordre: 6,
    section: 'Votre profil',
    type: 'single',
    title: 'Parmi ces savoir-faire, lequel est le plus proche de ce que vous faites bien ?',
    options: [
      {
        id: 'sf-data',
        label: "Gérer des données, des tableaux de bord, du reporting ou de l'analyse",
        iconKind: 'calculator',
      },
      {
        id: 'sf-anim',
        label: 'Animer des groupes, former, accompagner des publics variés',
        iconKind: 'school',
      },
      {
        id: 'sf-projet',
        label: 'Piloter un projet de A à Z — planning, livrables, parties prenantes',
        iconKind: 'briefcase',
      },
      {
        id: 'sf-qualite',
        label: 'Gérer la qualité, la conformité, les normes ou les process',
        iconKind: 'shield',
      },
      {
        id: 'sf-flux',
        label: 'Organiser des flux physiques — stocks, approvisionnement, logistique',
        iconKind: 'package',
      },
    ],
    transitionAfter: 'On a cerné vos forces. Place à votre projet et à ce qui compte pour vous.',
  },
  {
    id: 7,
    ordre: 7,
    section: 'Votre projet',
    type: 'single',
    title: 'Sur quelle partie de la chaîne alimentaire vous imaginez-vous agir ?',
    options: [
      {
        id: 'chaine-prod',
        label: 'À la production — cultiver, élever, faire pousser',
        iconKind: 'sprout',
      },
      {
        id: 'chaine-transfo',
        label: 'À la transformation — cuisiner, fabriquer, améliorer les produits',
        iconKind: 'factory',
      },
      {
        id: 'chaine-distrib',
        label: 'À la distribution — organiser les flux, rapprocher producteurs et consommateurs',
        iconKind: 'cart',
      },
      {
        id: 'chaine-table',
        label: 'À la table — restauration, éducation alimentaire, gastronomie durable',
        iconKind: 'utensils',
      },
      {
        id: 'chaine-systeme',
        label: "Sur l'ensemble du système — projets territoriaux, stratégie, coordination",
        iconKind: 'globe',
      },
    ],
  },
  {
    id: 8,
    ordre: 8,
    section: 'Vos contraintes',
    type: 'single',
    title: 'Certains métiers demandent un vrai travail physique. Et pour vous ?',
    options: [
      {
        id: 'phys-atout',
        label: "C'est un atout — j'aime le travail physique",
        iconKind: 'muscle',
      },
      {
        id: 'phys-ponctuel',
        label: "C'est possible ponctuellement, mais pas tous les jours",
        iconKind: 'balance',
      },
      { id: 'phys-eviter', label: "Je dois l'éviter (santé, préférence forte)", iconKind: 'chair' },
    ],
  },
  {
    id: 9,
    ordre: 9,
    section: 'Vos contraintes',
    type: 'single',
    title: 'Dans quel type de territoire vous projetez-vous ?',
    options: [
      { id: 'terr-urbain', label: 'Plutôt en ville ou en périphérie urbaine', iconKind: 'city' },
      {
        id: 'terr-rural',
        label: 'Plutôt à la campagne, en zone rurale ou agricole',
        iconKind: 'wheat',
      },
      {
        id: 'terr-indiff',
        label: "Peu importe — je m'adapte au territoire du métier",
        iconKind: 'shuffle',
      },
    ],
  },
  {
    id: 10,
    ordre: 10,
    section: 'Vos contraintes',
    type: 'single',
    title: 'Dans quel délai souhaitez-vous être en activité dans votre nouveau domaine ?',
    options: [
      {
        id: 'hor-3mois',
        label: "Dans les 3 prochains mois — j'ai besoin d'insertion rapide",
        iconKind: 'zap',
      },
      {
        id: 'hor-6-12',
        label: "D'ici 6 à 12 mois — je me prépare et je suis prêt·e à me former",
        iconKind: 'calendar',
      },
      {
        id: 'hor-1-2ans',
        label: 'Dans 1 à 2 ans — je peux me permettre une formation longue',
        iconKind: 'hourglass',
      },
      {
        id: 'hor-libre',
        label: 'Pas de pression de délai — je cherche le bon chemin, pas le plus court',
        iconKind: 'telescope',
      },
    ],
  },
  {
    id: 11,
    ordre: 11,
    section: 'Vos contraintes',
    type: 'single',
    title: 'Si une formation est nécessaire, combien de temps pouvez-vous y consacrer ?',
    options: [
      { id: 'form-courte', label: 'Moins de 3 mois', iconKind: 'zap' },
      { id: 'form-moyenne', label: 'Entre 3 mois et 1 an', iconKind: 'calendar' },
      { id: 'form-longue', label: "Plus d'un an, si le projet en vaut la peine", iconKind: 'cap' },
      { id: 'form-aucune', label: 'Je ne peux pas me former pour le moment', iconKind: 'cross' },
    ],
    transitionAfter:
      'Presque terminé. Quelques questions pour affiner ce qui compte vraiment pour vous.',
  },
  {
    id: 12,
    ordre: 12,
    section: 'Votre projet',
    type: 'single',
    title: 'Dans quel type de structure aimeriez-vous travailler ?',
    options: [
      {
        id: 'struct-ess',
        label: 'Association, coopérative, économie sociale et solidaire',
        iconKind: 'seedling',
      },
      {
        id: 'struct-public',
        label: 'Secteur public, collectivités (cantines, communes...)',
        iconKind: 'landmark',
      },
      {
        id: 'struct-prive',
        label: 'Entreprise privée (PME, industrie, distribution...)',
        iconKind: 'city',
      },
      {
        id: 'struct-creation',
        label: 'À mon compte — créer ou reprendre une activité',
        iconKind: 'rocket',
      },
    ],
  },
  {
    id: 13,
    ordre: 13,
    section: 'Votre projet',
    type: 'single',
    title: 'Avez-vous déjà été en contact avec le monde agricole ou alimentaire ?',
    options: [
      {
        id: 'contact-non',
        label: "Non — c'est une découverte totale, et c'est ce qui m'attire",
        iconKind: 'telescope',
      },
      {
        id: 'contact-perso',
        label: 'Oui, dans ma vie personnelle (potager, consommation engagée, AMAP...)',
        iconKind: 'sprout',
      },
      {
        id: 'contact-formation',
        label: 'Oui, via une formation, un stage ou du bénévolat dans ce domaine',
        iconKind: 'book',
      },
      {
        id: 'contact-pro',
        label: "Oui — j'ai une vraie expérience professionnelle dans ce secteur",
        iconKind: 'briefcase',
      },
    ],
  },
  {
    id: 14,
    ordre: 14,
    section: 'Votre projet',
    type: 'multi',
    title: "Dans votre prochain métier, qu'est-ce qui prime vraiment pour vous ?",
    hint: 'Choisissez jusqu’à 2 réponses.',
    minSelect: 1,
    maxSelect: 2,
    options: [
      {
        id: 'prime-impact',
        label: 'Un impact environnemental direct et mesurable (sol, eau, biodiversité)',
        iconKind: 'leaf2',
      },
      {
        id: 'prime-humain',
        label: 'Un lien humain fort — transmettre, accompagner, former',
        iconKind: 'handshake',
      },
      {
        id: 'prime-local',
        label: "Contribuer à l'économie locale — circuits courts, territoires",
        iconKind: 'hand',
      },
      {
        id: 'prime-innover',
        label: 'Innover — expérimenter de nouvelles pratiques, être à la frontière du secteur',
        iconKind: 'zap',
      },
      {
        id: 'prime-qualite',
        label: 'Garantir la qualité et la sécurité — ce que les gens mangent compte',
        iconKind: 'shield',
      },
    ],
  },
  {
    id: 15,
    ordre: 15,
    section: 'Votre profil',
    type: 'single',
    title: 'Face à un problème professionnel complexe, comment réagissez-vous naturellement ?',
    options: [
      {
        id: 'pb-systeme',
        label: "Je cherche d'abord à comprendre le système dans sa globalité",
        iconKind: 'globe',
      },
      {
        id: 'pb-mobilise',
        label: "Je mobilise les bonnes personnes — je fédère autour d'une solution",
        iconKind: 'users',
      },
      {
        id: 'pb-action',
        label: "Je passe vite à l'action et j'ajuste en marchant",
        iconKind: 'zap',
      },
      {
        id: 'pb-analyse',
        label: "J'analyse les données disponibles et je structure une réponse",
        iconKind: 'calculator',
      },
      {
        id: 'pb-inspire',
        label: "Je m'inspire de ce qui a marché ailleurs et j'adapte",
        iconKind: 'refresh',
      },
    ],
  },
]
