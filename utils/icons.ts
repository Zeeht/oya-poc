/**
 * Registry de pictogrammes line-art (style Lucide / phosphor).
 * Référence : `oya-prototype/project/questions-data.jsx` (vocabulaire `Ico`).
 *
 * On stocke chaque icône comme un tableau de `path d="..."` plutôt que comme
 * un component séparé. Avantages :
 * - 50+ icônes en 60 lignes au lieu de 50 fichiers .vue
 * - Sérialisable / lookup par clé string (utile quand les icônes viennent
 *   d'Airtable plus tard via `Question.options[].iconKind`)
 * - Pas de bundle splitting inutile sur des SVG inline de 200 octets
 *
 * Le composant `<UiIcon>` (cf. `components/ui/UiIcon.vue`) consomme ce
 * registry et rend le SVG normalisé (24×24 viewBox, stroke 1.6, rounded caps).
 */

export type IconPaths = readonly string[]

/* eslint-disable @typescript-eslint/no-explicit-any */
// Le type est déjà fortement contraint par `IconPaths`, on désactive any pour
// les opts de path optionnelles (peu utilisé en pratique).

export const ICON_REGISTRY: Record<string, IconPaths> = {
  briefcase: ['M4 7h16v13H4z', 'M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2', 'M4 13h16'],
  refresh: [
    'M3 12a9 9 0 0115-6.7L21 8',
    'M21 3v5h-5',
    'M21 12a9 9 0 01-15 6.7L3 16',
    'M3 21v-5h5',
  ],
  search: ['M11 4a7 7 0 100 14 7 7 0 000-14z', 'M16 16l5 5'],
  book: ['M4 4h7a3 3 0 013 3v13', 'M20 4h-7a3 3 0 00-3 3v13', 'M4 4v16h7', 'M20 4v16h-7'],
  pause: ['M9 5v14', 'M15 5v14'],
  wheat: [
    'M12 22V8',
    'M8 8c0-3 4-3 4-3s4 0 4 3',
    'M5 12c0-2 3-2 4-1 1 1 1 4 0 4S5 14 5 12z',
    'M19 12c0-2-3-2-4-1-1 1-1 4 0 4s4-1 4-3z',
    'M5 17c0-2 3-2 4-1 1 1 1 4 0 4S5 19 5 17z',
    'M19 17c0-2-3-2-4-1-1 1-1 4 0 4s4-1 4-3z',
  ],
  utensils: ['M5 3v8a2 2 0 002 2v8', 'M9 3v6', 'M5 3v6', 'M19 3c-2 0-3 2-3 5s1 5 3 5v8'],
  factory: ['M3 21V11l5 3V11l5 3V11l5 3v7H3z', 'M7 17h2', 'M11 17h2', 'M15 17h2'],
  cart: ['M2 4h2l3 12h12l2-8H6', 'M9 20a1 1 0 100-2 1 1 0 000 2z', 'M17 20a1 1 0 100-2 1 1 0 000 2z'],
  school: ['M3 10l9-5 9 5-9 5-9-5z', 'M7 12v5c0 1 2 2 5 2s5-1 5-2v-5'],
  monitor: ['M3 5h18v12H3z', 'M9 21h6', 'M12 17v4'],
  heart: ['M12 20s-8-5-8-11a5 5 0 019-3 5 5 0 019 3c0 6-8 11-8 11h-2z'],
  hammer: ['M14 6l6 6-3 3-6-6 3-3z', 'M11 9l-7 7v4h4l7-7'],
  scale: ['M12 3v18', 'M5 21h14', 'M5 7h14', 'M5 7l-2 5h6l-2-5', 'M19 7l-2 5h6l-2-5'],
  palette: [
    'M12 3a9 9 0 100 18 3 3 0 000-6h-1a2 2 0 010-4h2a3 3 0 003-3 5 5 0 00-7-5z',
    'M7 11a1 1 0 100-2 1 1 0 000 2z',
    'M11 6a1 1 0 100-2 1 1 0 000 2z',
    'M16 8a1 1 0 100-2 1 1 0 000 2z',
  ],
  tools: ['M14 7l3-3 3 3-3 3-3-3z', 'M14 7l-9 9v3h3l9-9', 'M5 19l-2 2'],
  fileMinus: ['M7 3h7l5 5v13H7z', 'M14 3v5h5', 'M9 14h6'],
  graduation: ['M2 9l10-5 10 5-10 5-10-5z', 'M6 12v4c0 1 3 3 6 3s6-2 6-3v-4', 'M22 9v6'],
  certificate: ['M5 4h14v12H5z', 'M8 8h8', 'M8 11h5', 'M9 16v4l3-2 3 2v-4'],
  building: ['M5 21V5h10v16', 'M15 11h4v10', 'M8 8h2', 'M8 12h2', 'M8 16h2'],
  target: [
    'M12 3a9 9 0 100 18 9 9 0 000-18z',
    'M12 7a5 5 0 100 10 5 5 0 000-10z',
    'M12 11a1 1 0 100 2 1 1 0 000-2z',
  ],
  sprout: ['M12 20v-7', 'M12 13c-3 0-5-2-5-5 3 0 5 2 5 5z', 'M12 13c3 0 5-2 5-5-3 0-5 2-5 5z'],
  chef: [
    'M6 13a4 4 0 014-7 4 4 0 018 0 4 4 0 010 8H6z',
    'M6 14h12v6H6z',
    'M9 17h.01',
    'M12 17h.01',
    'M15 17h.01',
  ],
  package: ['M21 8l-9-5-9 5 9 5 9-5z', 'M3 8v8l9 5 9-5V8', 'M12 13v9'],
  megaphone: ['M3 11l11-6v14l-11-6z', 'M3 11v0a2 2 0 000 4h2v-4H3z', 'M14 9l5-2v10l-5-2'],
  calculator: [
    'M5 3h14v18H5z',
    'M8 7h8',
    'M8 11h.01',
    'M12 11h.01',
    'M16 11h.01',
    'M8 15h.01',
    'M12 15h.01',
    'M16 15h.01',
    'M8 19h8',
  ],
  users: ['M9 12a4 4 0 100-8 4 4 0 000 8z', 'M2 21c0-4 3-7 7-7s7 3 7 7', 'M16 6a3 3 0 010 6', 'M22 21a5 5 0 00-5-5'],
  share: [
    'M6 12a3 3 0 100-6 3 3 0 000 6z',
    'M18 8a3 3 0 100-6 3 3 0 000 6z',
    'M18 22a3 3 0 100-6 3 3 0 000 6z',
    'M9 11l6-3',
    'M9 13l6 3',
  ],
  shield: ['M12 3l9 4v5c0 5-4 8-9 9-5-1-9-4-9-9V7l9-4z', 'M9 12l2 2 4-4'],
  tractor: [
    'M5 18a3 3 0 106 0 3 3 0 00-6 0z',
    'M16 18a2 2 0 104 0 2 2 0 00-4 0z',
    'M3 13V8h7l2 5h5v3',
    'M14 13V8h3l2 3',
  ],
  ban: ['M12 3a9 9 0 100 18 9 9 0 000-18z', 'M5 5l14 14'],
  hand: [
    'M9 11V5a1 1 0 012 0v6',
    'M11 11V4a1 1 0 012 0v7',
    'M13 11V5a1 1 0 012 0v6',
    'M15 11V7a1 1 0 012 0v8a6 6 0 01-6 6h-1a4 4 0 01-4-4l-2-5a1 1 0 012-1l1 2',
  ],
  globe: ['M12 3a9 9 0 100 18 9 9 0 000-18z', 'M3 12h18', 'M12 3a14 14 0 010 18', 'M12 3a14 14 0 000 18'],
  handshake: ['M3 14l5-5 4 4 5-5 4 4-2 2-3-3-5 5-4-4-2 2', 'M9 13l3 3'],
  coins: [
    'M8 11a5 3 0 1010 0 5 3 0 10-10 0z',
    'M8 11v3a5 3 0 0010 0v-3',
    'M3 7a5 3 0 1010 0 5 3 0 10-10 0z',
    'M3 7v3a5 3 0 005 3',
    'M3 10v3a5 3 0 005 3',
  ],
  trophy: [
    'M7 4h10v5a5 5 0 01-10 0V4z',
    'M5 6H3v2a3 3 0 003 3',
    'M19 6h2v2a3 3 0 01-3 3',
    'M9 17h6',
    'M12 14v3',
    'M9 21h6',
  ],
  muscle: ['M5 12c2-3 5-4 9-3 4 1 5 4 5 7', 'M11 9l-2 2 3 3 2-2', 'M3 21h16'],
  balance: [
    'M12 3v18',
    'M3 21h18',
    'M5 11l3-7 3 7M5 11h6M5 11a3 3 0 006 0',
    'M13 7l3-4 3 4m-6 0h6m-6 0a3 3 0 006 0',
  ],
  chair: ['M5 4h14v8H5z', 'M5 12v8', 'M19 12v8', 'M3 12h18', 'M7 18h10'],
  home: ['M3 11l9-7 9 7v9H3z', 'M9 20v-6h6v6'],
  car: ['M5 16l2-7h10l2 7v3H5z', 'M5 16h14', 'M8 19a1 1 0 100-2 1 1 0 000 2z', 'M16 19a1 1 0 100-2 1 1 0 000 2z'],
  train: ['M6 3h12v14H6z', 'M9 21l-2-2', 'M15 21l2-2', 'M9 12h6', 'M9 7h.01', 'M15 7h.01'],
  france: ['M5 3v18', 'M5 4h12l-2 4 2 4H5'],
  zap: ['M13 2L3 14h7l-1 8 10-12h-7l1-8z'],
  calendar: ['M5 5h14v15H5z', 'M5 9h14', 'M9 3v4', 'M15 3v4'],
  cap: ['M3 9l9-5 9 5-9 5-9-5z', 'M7 12v5c0 1 2 2 5 2s5-1 5-2v-5'],
  cross: ['M5 5l14 14', 'M19 5L5 19'],
  check: ['M5 12l4 4 10-10'],
  warning: ['M12 3l10 18H2L12 3z', 'M12 10v5', 'M12 18v.01'],
  lock: ['M5 11h14v10H5z', 'M8 11V8a4 4 0 018 0v3'],
  leaf2: ['M21 3c-7 0-15 4-15 13 0 3 1 5 1 5', 'M21 3c0 9-5 13-12 14'],
  flask: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3'],
  building2: [
    'M4 21V7h8v14',
    'M12 21V11h8v10',
    'M7 11h.01',
    'M7 15h.01',
    'M15 15h.01',
    'M15 19h.01',
  ],
  shuffle: ['M16 3h5v5', 'M3 21l18-18', 'M16 21h5v-5', 'M3 3l5 5', 'M21 16l-5 5'],
  seedling: [
    'M12 21v-9',
    'M12 12c0-4 3-7 7-7 0 4-3 7-7 7z',
    'M12 12C8 12 5 9 5 5c4 0 7 3 7 7z',
  ],
  city: ['M3 21V9l4-4 4 4v12', 'M11 21V13h6l4 4v4', 'M5 11h.01', 'M5 15h.01', 'M14 16h.01', 'M17 16h.01'],
  landmark: ['M3 22h18', 'M3 10l9-7 9 7', 'M5 22V10', 'M19 22V10', 'M9 22v-7', 'M15 22v-7'],
  rocket: [
    'M12 2c4 0 7 4 7 8s-3 7-7 7-7-3-7-7 3-8 7-8z',
    'M9 14l-2 5 5-2',
    'M12 9a1 1 0 100 2 1 1 0 000-2z',
  ],
  hourglass: ['M6 2h12', 'M6 22h12', 'M6 2v3l6 7-6 7v3', 'M18 2v3l-6 7 6 7v3'],
  telescope: ['M2 14l8-3 4 8-8 3-4-8z', 'M14 19l-2 4', 'M16 13l5-2-2-5-5 2', 'M11 11l3-1'],
} as const

/** Liste des `iconKind` valides (utile pour la validation Zod côté questions) */
export const ICON_KINDS = Object.keys(ICON_REGISTRY)

/** Lookup sûr — retourne un tableau vide si la clé n'existe pas */
export const getIconPaths = (kind: string): IconPaths => ICON_REGISTRY[kind] ?? []
