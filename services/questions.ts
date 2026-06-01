/**
 * Questions du questionnaire — V1 statique en attendant le câblage WF1.
 *
 * Ces 13 questions sont la transcription fidèle de
 * `oya-prototype/project/questions-data.jsx`. Quand WF1 sera câblé, on
 * remplacera ce module par un fetch build-time vers le webhook n8n
 * `${N8N_WEBHOOK_BASE_URL}/oya/questions` (cf. `nuxt.config.ts.runtimeConfig`).
 *
 * Les `iconKind` doivent appartenir au registry de `utils/icons.ts`.
 */
import type { Question } from '~/types'

export const QUESTIONS: Question[] = [
  {
    id: 1,
    ordre: 1,
    section: 'Votre situation',
    type: 'single',
    title: 'Quelle est votre situation professionnelle actuelle ?',
    options: [
      { id: 'cdi', label: 'En poste (CDI / CDD)', iconKind: 'briefcase' },
      { id: 'reconv', label: 'En reconversion en cours', iconKind: 'refresh' },
      { id: 'recherche', label: "En recherche d'emploi", iconKind: 'search' },
      { id: 'form', label: 'En formation', iconKind: 'book' },
      { id: 'pause', label: 'En pause professionnelle (parentale, sabbatique…)', iconKind: 'pause' },
    ],
  },
  {
    id: 2,
    ordre: 2,
    section: 'Votre situation',
    type: 'single',
    title: 'Dans quel secteur avez-vous principalement travaillé ?',
    options: [
      { id: 'agri', label: 'Agriculture / Élevage / Pêche', iconKind: 'wheat' },
      { id: 'resto', label: 'Restauration / Hôtellerie', iconKind: 'utensils' },
      { id: 'indus', label: 'Industrie agroalimentaire', iconKind: 'factory' },
      { id: 'commerce', label: 'Commerce / Distribution', iconKind: 'cart' },
      { id: 'edu', label: 'Éducation / Formation', iconKind: 'school' },
      { id: 'tech', label: 'Tech / Numérique', iconKind: 'monitor' },
      { id: 'sante', label: 'Santé / Social', iconKind: 'heart' },
      { id: 'btp', label: 'BTP / Artisanat', iconKind: 'hammer' },
      { id: 'finance', label: 'Finance / Gestion / Droit', iconKind: 'scale' },
      { id: 'comm', label: 'Communication / Culture / Art', iconKind: 'palette' },
      { id: 'autre', label: 'Autre secteur', iconKind: 'tools' },
    ],
    transitionAfter:
      "Bien noté. Votre expérience passée est une vraie ressource — même hors du secteur alimentaire.",
  },
  {
    id: 3,
    ordre: 3,
    section: 'Votre profil',
    type: 'single',
    title: 'Quel est votre niveau de formation ?',
    options: [
      { id: 'n0', label: 'Sans diplôme ou CAP / BEP', iconKind: 'fileMinus' },
      { id: 'n1', label: 'Bac ou équivalent', iconKind: 'graduation' },
      { id: 'n2', label: 'Bac +2 / BTS / DUT', iconKind: 'certificate' },
      { id: 'n3', label: 'Bac +3 / Licence', iconKind: 'building' },
      { id: 'n5', label: 'Bac +4 / 5 ou plus', iconKind: 'target' },
    ],
  },
  {
    id: 4,
    ordre: 4,
    section: 'Votre profil',
    type: 'multi',
    minSelect: 1,
    title: 'Parmi ces compétences, lesquelles maîtrisez-vous ?',
    hint: 'Plusieurs réponses possibles.',
    options: [
      { id: 'agri-tech', label: 'Techniques agricoles / maraîchage', iconKind: 'sprout' },
      { id: 'cuisine', label: 'Cuisine / transformation alimentaire', iconKind: 'chef' },
      { id: 'logistic', label: 'Logistique / gestion de stock', iconKind: 'package' },
      { id: 'vente', label: 'Vente / relation client', iconKind: 'megaphone' },
      { id: 'gestion', label: 'Gestion / comptabilité / administration', iconKind: 'calculator' },
      { id: 'manag', label: "Management / encadrement d'équipe", iconKind: 'users' },
      { id: 'digital', label: 'Communication digitale / réseaux sociaux', iconKind: 'share' },
      { id: 'qualite', label: 'Qualité / contrôle / réglementation', iconKind: 'shield' },
      { id: 'engins', label: "Conduite d'engins / mécanique", iconKind: 'tractor' },
      { id: 'none', label: 'Aucune de ces compétences', iconKind: 'ban', exclusive: true },
    ],
  },
  {
    id: 5,
    ordre: 5,
    section: 'Votre profil',
    type: 'multi',
    minSelect: 2,
    maxSelect: 3,
    title: 'Et parmi ces qualités, lesquelles vous décrivent le mieux ?',
    hint: '2 à 3 réponses.',
    options: [
      { id: 'convaincre', label: "À l'aise pour convaincre et expliquer", iconKind: 'megaphone' },
      { id: 'manuel', label: 'Plutôt manuel·le et concret·e', iconKind: 'hammer' },
      { id: 'complexe', label: "J'aime résoudre des problèmes complexes", iconKind: 'target' },
      { id: 'enviro', label: 'Sensible aux enjeux environnementaux', iconKind: 'leaf2' },
      { id: 'terrain', label: "J'aime travailler en équipe sur le terrain", iconKind: 'users' },
      { id: 'rigueur', label: 'Rigoureux·se et organisé·e', iconKind: 'shield' },
      { id: 'creatif', label: 'Créatif·ve et force de proposition', iconKind: 'palette' },
      {
        id: 'transmettre',
        label: "À l'aise pour former ou accompagner d'autres personnes",
        iconKind: 'handshake',
      },
    ],
    transitionAfter: 'Parfait. On entre maintenant dans les questions sur votre projet de vie.',
  },
  {
    id: 6,
    ordre: 6,
    section: 'Votre projet',
    type: 'single',
    title: "Qu'est-ce qui vous attire avant tout dans un métier de la transition alimentaire ?",
    options: [
      { id: 'impact', label: "Avoir un impact concret sur l'environnement", iconKind: 'globe' },
      { id: 'local', label: "Contribuer à l'alimentation de ma communauté locale", iconKind: 'hand' },
      { id: 'secteur', label: 'Trouver un secteur qui recrute et qui dure', iconKind: 'coins' },
      { id: 'tangible', label: 'Renouer avec quelque chose de tangible, de réel', iconKind: 'wheat' },
      { id: 'reinvent', label: 'Changer radicalement de voie et me réinventer', iconKind: 'refresh' },
      {
        id: 'entrepren',
        label: 'Développer mon propre projet ou ma propre structure',
        iconKind: 'trophy',
      },
    ],
  },
  {
    id: 7,
    ordre: 7,
    section: 'Vos contraintes',
    type: 'single',
    title:
      "Certains métiers impliquent un travail physique important. Quel est votre rapport à ça ?",
    options: [
      { id: 'ok', label: "Je suis à l'aise avec le travail physique, c'est même un plus", iconKind: 'muscle' },
      { id: 'ponctuel', label: 'Ça ne me dérange pas si c\'est ponctuel', iconKind: 'balance' },
      { id: 'sedentaire', label: 'Je préfère un poste principalement sédentaire / bureau', iconKind: 'chair' },
    ],
  },
  {
    id: 8,
    ordre: 8,
    section: 'Vos contraintes',
    type: 'single',
    title: 'Êtes-vous prêt·e à vous déplacer ou déménager pour ce métier ?',
    options: [
      { id: 'local', label: 'Je reste dans ma zone géographique actuelle', iconKind: 'home' },
      { id: '50km', label: 'Je peux me déplacer dans un rayon de 50 km', iconKind: 'car' },
      { id: 'regional', label: "Je suis mobile à l'échelle régionale", iconKind: 'train' },
      { id: 'france', label: 'Je suis mobile partout en France', iconKind: 'france' },
    ],
    transitionAfter: 'Presque là. Encore 5 questions sur vos contraintes pratiques.',
  },
  {
    id: 9,
    ordre: 9,
    section: 'Vos contraintes',
    type: 'single',
    title: 'Si une formation est nécessaire, combien de temps pouvez-vous y consacrer ?',
    options: [
      { id: 'courte', label: 'Courte : moins de 3 mois', iconKind: 'zap' },
      { id: 'moyen', label: 'Moyenne : 3 à 12 mois', iconKind: 'calendar' },
      { id: 'longue', label: "Longue : plus d'un an si ça vaut le coup", iconKind: 'cap' },
      { id: 'non', label: 'Je ne peux pas me former pour le moment', iconKind: 'cross' },
    ],
  },
  {
    id: 10,
    ordre: 10,
    section: 'Vos contraintes',
    type: 'single',
    title: 'Avez-vous une contrainte de rémunération minimale à respecter ?',
    options: [
      { id: 'non', label: 'Non, je peux accepter une baisse de revenu temporaire', iconKind: 'check' },
      { id: 'smic', label: 'Oui, je dois maintenir un revenu minimum (SMIC environ)', iconKind: 'warning' },
      { id: 'haut', label: 'Oui, ma contrainte est importante (au-dessus du SMIC)', iconKind: 'lock' },
    ],
  },
  {
    id: 11,
    ordre: 11,
    section: 'Votre projet',
    type: 'single',
    title: 'Dans quel environnement vous projetez-vous ?',
    options: [
      {
        id: 'terrain',
        label: 'En plein air / sur le terrain (exploitation, marché, livraison)',
        iconKind: 'leaf2',
      },
      { id: 'atelier', label: 'En atelier / laboratoire / cuisine professionnelle', iconKind: 'flask' },
      {
        id: 'bureau',
        label: 'En bureau / structure (association, coopérative, entreprise)',
        iconKind: 'building2',
      },
      { id: 'mix', label: 'Un mix des deux (terrain + bureau)', iconKind: 'shuffle' },
    ],
  },
  {
    id: 12,
    ordre: 12,
    section: 'Votre projet',
    type: 'single',
    title: 'Dans quel type de structure voulez-vous travailler ?',
    options: [
      { id: 'asso', label: 'Petite structure / association / coopérative', iconKind: 'seedling' },
      { id: 'pme', label: 'Entreprise privée (PME ou grand groupe)', iconKind: 'city' },
      { id: 'public', label: 'Secteur public / collectivité', iconKind: 'landmark' },
      { id: 'creation', label: 'Je veux créer ma propre activité', iconKind: 'rocket' },
    ],
  },
  {
    id: 13,
    ordre: 13,
    section: 'Votre projet',
    type: 'single',
    title: 'Dans combien de temps souhaitez-vous être en poste dans ce nouveau métier ?',
    options: [
      { id: '6m', label: 'Dans moins de 6 mois', iconKind: 'zap' },
      { id: '1an', label: 'Entre 6 mois et 1 an', iconKind: 'calendar' },
      { id: '2ans', label: 'Dans 1 à 2 ans', iconKind: 'hourglass' },
      { id: 'explor', label: "Je suis encore en phase d'exploration, pas d'urgence", iconKind: 'telescope' },
    ],
  },
]
