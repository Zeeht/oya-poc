#!/usr/bin/env node
/**
 * gen-questions-fallback.mjs — génère `services/questions.ts` (le FALLBACK
 * statique du questionnaire) comme snapshot fidèle de la source de vérité.
 *
 * POURQUOI CE SCRIPT EXISTE
 * -------------------------
 * `services/questions.ts` n'est PAS du contenu écrit à la main : c'est une
 * projection de la table Questions d'Airtable. Quand n8n est éteint (ou en
 * preset Nitro `static`), c'est ce fichier que voit le visiteur — il DOIT
 * donc rester strictement aligné sur Airtable (cf. AUDIT P0-3). Toute modif
 * du contenu des questions côté Airtable => relancer ce script.
 *
 * SOURCE DE CONTENU (label/ordre/type) — par priorité :
 *   1. W1BIS_URL si défini  → fetch live (= Airtable où actif=true). À utiliser
 *      APRÈS la bascule V2, ou depuis le PC où n8n tourne.
 *      ex: W1BIS_URL=http://localhost:5678/webhook/oya-questions \
 *          node scripts/gen-questions-fallback.mjs
 *   2. sinon scripts/questions-v2-airtable.json (snapshot hors-ligne, forme
 *      identique au payload W1bis). Utilisé en sandbox / CI / sans n8n.
 *
 * HABILLAGE (cosmétique, défini ici, JAMAIS dans Airtable) :
 *   section, iconKind par option, transitions, et surtout min/maxSelect.
 *   W1bis ne transmet PAS min/max : c'est `mergeQuestions` (useQuestions.ts)
 *   qui les récupère du fallback PAR `ordre`. Sans le maxSelect:2 défini ici,
 *   la question multi (ordre 14) serait illimitée en ligne. Idem `exclusive`.
 *   Les `id` d'option et l'ORDRE des options sont critiques : `option_index`
 *   envoyé à W1 est la POSITION de l'option (buildSubmitPayload). L'ordre des
 *   options du fallback doit donc rester celui d'Airtable — c'est le cas car
 *   on émet les options dans l'ordre de la source.
 *
 * USAGE
 *   node scripts/gen-questions-fallback.mjs            # (re)génère le fichier
 *   node scripts/gen-questions-fallback.mjs --check    # exit 1 si le fichier
 *                                                       # commité a dérivé
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import prettier from 'prettier'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const SNAPSHOT = join(__dirname, 'questions-v2-airtable.json')
const OUT = join(ROOT, 'services', 'questions.ts')
const ICONS = join(ROOT, 'utils', 'icons.ts')

const CHECK = process.argv.includes('--check')

// Sections valides (doit matcher types/Question.ts:QuestionSection)
const VALID_SECTIONS = ['Votre situation', 'Votre profil', 'Votre projet', 'Vos contraintes']

// Habillage V2 — clé = ordre. options[] DANS L'ORDRE Airtable.
const HABILLAGE = {
  1: {
    section: 'Votre situation',
    options: [
      { id: 'reconversion', iconKind: 'refresh' },
      { id: 'exploration', iconKind: 'search' },
      { id: 'recherche', iconKind: 'briefcase' },
      { id: 'creation', iconKind: 'rocket' },
      { id: 'evolution', iconKind: 'sprout' },
    ],
  },
  2: {
    section: 'Votre situation',
    transitionAfter:
      'Votre parcours est une vraie ressource — même hors du secteur alimentaire. On regarde maintenant votre profil.',
    options: [
      { id: 'management', iconKind: 'users' },
      { id: 'technique', iconKind: 'monitor' },
      { id: 'commerce', iconKind: 'megaphone' },
      { id: 'operationnel', iconKind: 'tractor' },
      { id: 'social', iconKind: 'heart' },
    ],
  },
  3: {
    section: 'Votre profil',
    options: [
      { id: 'qualif0', iconKind: 'fileMinus' },
      { id: 'qualif1', iconKind: 'certificate' },
      { id: 'qualif2', iconKind: 'graduation' },
      { id: 'qualif3', iconKind: 'cap' },
    ],
  },
  4: {
    section: 'Votre profil',
    options: [
      { id: 'exp-debut', iconKind: 'sprout' },
      { id: 'exp-autonome', iconKind: 'check' },
      { id: 'exp-manager', iconKind: 'users' },
      { id: 'exp-mixte', iconKind: 'shuffle' },
    ],
  },
  5: {
    section: 'Votre profil',
    options: [
      { id: 'posture-coord', iconKind: 'users' },
      { id: 'posture-analyse', iconKind: 'target' },
      { id: 'posture-produit', iconKind: 'hammer' },
      { id: 'posture-transmet', iconKind: 'handshake' },
      { id: 'posture-convainc', iconKind: 'megaphone' },
    ],
  },
  6: {
    section: 'Votre profil',
    transitionAfter: 'On a cerné vos forces. Place à votre projet et à ce qui compte pour vous.',
    options: [
      { id: 'sf-data', iconKind: 'calculator' },
      { id: 'sf-anim', iconKind: 'school' },
      { id: 'sf-projet', iconKind: 'briefcase' },
      { id: 'sf-qualite', iconKind: 'shield' },
      { id: 'sf-flux', iconKind: 'package' },
    ],
  },
  7: {
    section: 'Votre projet',
    options: [
      { id: 'chaine-prod', iconKind: 'sprout' },
      { id: 'chaine-transfo', iconKind: 'factory' },
      { id: 'chaine-distrib', iconKind: 'cart' },
      { id: 'chaine-table', iconKind: 'utensils' },
      { id: 'chaine-systeme', iconKind: 'globe' },
    ],
  },
  8: {
    section: 'Vos contraintes',
    options: [
      { id: 'phys-atout', iconKind: 'muscle' },
      { id: 'phys-ponctuel', iconKind: 'balance' },
      { id: 'phys-eviter', iconKind: 'chair' },
    ],
  },
  9: {
    section: 'Vos contraintes',
    options: [
      { id: 'terr-urbain', iconKind: 'city' },
      { id: 'terr-rural', iconKind: 'wheat' },
      { id: 'terr-indiff', iconKind: 'shuffle' },
    ],
  },
  10: {
    section: 'Vos contraintes',
    options: [
      { id: 'hor-3mois', iconKind: 'zap' },
      { id: 'hor-6-12', iconKind: 'calendar' },
      { id: 'hor-1-2ans', iconKind: 'hourglass' },
      { id: 'hor-libre', iconKind: 'telescope' },
    ],
  },
  11: {
    section: 'Vos contraintes',
    transitionAfter:
      'Presque terminé. Quelques questions pour affiner ce qui compte vraiment pour vous.',
    options: [
      { id: 'form-courte', iconKind: 'zap' },
      { id: 'form-moyenne', iconKind: 'calendar' },
      { id: 'form-longue', iconKind: 'cap' },
      { id: 'form-aucune', iconKind: 'cross' },
    ],
  },
  12: {
    section: 'Votre projet',
    options: [
      { id: 'struct-ess', iconKind: 'seedling' },
      { id: 'struct-public', iconKind: 'landmark' },
      { id: 'struct-prive', iconKind: 'city' },
      { id: 'struct-creation', iconKind: 'rocket' },
    ],
  },
  13: {
    section: 'Votre projet',
    options: [
      { id: 'contact-non', iconKind: 'telescope' },
      { id: 'contact-perso', iconKind: 'sprout' },
      { id: 'contact-formation', iconKind: 'book' },
      { id: 'contact-pro', iconKind: 'briefcase' },
    ],
  },
  14: {
    section: 'Votre projet',
    // multi : W1bis ne transmet pas le cap → c'est CE maxSelect qui borne la
    // sélection à 2 (cf. spec V2 Q14). minSelect:1 = au moins un choix.
    minSelect: 1,
    maxSelect: 2,
    hint: 'Choisissez jusqu’à 2 réponses.',
    options: [
      { id: 'prime-impact', iconKind: 'leaf2' },
      { id: 'prime-humain', iconKind: 'handshake' },
      { id: 'prime-local', iconKind: 'hand' },
      { id: 'prime-innover', iconKind: 'zap' },
      { id: 'prime-qualite', iconKind: 'shield' },
    ],
  },
  15: {
    section: 'Votre profil',
    options: [
      { id: 'pb-systeme', iconKind: 'globe' },
      { id: 'pb-mobilise', iconKind: 'users' },
      { id: 'pb-action', iconKind: 'zap' },
      { id: 'pb-analyse', iconKind: 'calculator' },
      { id: 'pb-inspire', iconKind: 'refresh' },
    ],
  },
}

// Récupère les iconKinds valides depuis utils/icons.ts (reste en phase)
function loadValidIconKinds() {
  const txt = readFileSync(ICONS, 'utf8')
  const body = txt.slice(txt.indexOf('ICON_REGISTRY'))
  const kinds = new Set()
  for (const m of body.matchAll(/^\s{2}([A-Za-z0-9_]+):\s*\[/gm)) kinds.add(m[1])
  if (kinds.size === 0) throw new Error('Aucun iconKind extrait de utils/icons.ts')
  return kinds
}

// Charge la source : W1bis live (si W1BIS_URL) sinon snapshot hors-ligne
async function loadSource() {
  const url = process.env.W1BIS_URL
  if (url) {
    const res = await fetch(url)
    if (!res.ok) throw new Error('W1bis ' + url + ' a répondu ' + res.status)
    const data = await res.json()
    return { origin: 'W1bis (' + url + ')', questions: data.questions ?? data }
  }
  const data = JSON.parse(readFileSync(SNAPSHOT, 'utf8'))
  return { origin: 'snapshot scripts/questions-v2-airtable.json', questions: data.questions }
}

const jsStr = (s) => JSON.stringify(s) // échappements/unicode propres

function build(questions, validIcons) {
  const errors = []
  const sorted = [...questions].sort((a, b) => a.ordre - b.ordre)

  const ordres = sorted.map((q) => q.ordre)
  const expected = Array.from({ length: sorted.length }, (_, i) => i + 1)
  if (JSON.stringify(ordres) !== JSON.stringify(expected))
    errors.push('Ordres non contigus 1..' + sorted.length + ' : [' + ordres.join(', ') + ']')

  const blocks = sorted.map((q) => {
    const hab = HABILLAGE[q.ordre]
    if (!hab) {
      errors.push("Pas d'habillage pour l'ordre " + q.ordre)
      return ''
    }
    if (!VALID_SECTIONS.includes(hab.section))
      errors.push('Section invalide "' + hab.section + '" (ordre ' + q.ordre + ')')
    if (hab.options.length !== q.options.length)
      errors.push(
        'Ordre ' + q.ordre + ' : ' + q.options.length + ' options source vs ' +
          hab.options.length + ' habillage',
      )
    if (q.type === 'multi' && q.ordre !== 14)
      errors.push('Ordre ' + q.ordre + " est multi mais seul l'ordre 14 devrait l'être")

    const opts = q.options.map((o, i) => {
      const h = hab.options[i] ?? { id: 'q' + q.ordre + '-opt' + i, iconKind: 'dot' }
      if (!validIcons.has(h.iconKind))
        errors.push('iconKind inconnu "' + h.iconKind + '" (ordre ' + q.ordre + ', option ' + i + ')')
      const extra = h.exclusive ? ', exclusive: true' : ''
      return (
        '      { id: ' + jsStr(h.id) + ', label: ' + jsStr(o.label) +
        ', iconKind: ' + jsStr(h.iconKind) + extra + ' },'
      )
    })

    const lines = []
    lines.push('  {')
    lines.push('    id: ' + q.ordre + ',')
    lines.push('    ordre: ' + q.ordre + ',')
    lines.push('    section: ' + jsStr(hab.section) + ',')
    lines.push('    type: ' + jsStr(q.type) + ',')
    lines.push('    title: ' + jsStr(q.texte_question) + ',')
    if (hab.hint) lines.push('    hint: ' + jsStr(hab.hint) + ',')
    if (hab.minSelect != null) lines.push('    minSelect: ' + hab.minSelect + ',')
    if (hab.maxSelect != null) lines.push('    maxSelect: ' + hab.maxSelect + ',')
    lines.push('    options: [')
    lines.push(...opts)
    lines.push('    ],')
    if (hab.transitionAfter) lines.push('    transitionAfter: ' + jsStr(hab.transitionAfter) + ',')
    lines.push('  },')
    return lines.join('\n')
  })

  if (errors.length) {
    console.error('Erreurs de génération :\n - ' + errors.join('\n - '))
    process.exit(1)
  }

  const header = [
    '/**',
    ' * Questions du questionnaire — FALLBACK statique V2 (15 questions).',
    ' *',
    ' * FICHIER GÉNÉRÉ — NE PAS ÉDITER À LA MAIN.',
    ' * Source : table Questions Airtable (base appxHIL8PRtrHEbD9), via W1bis.',
    ' * Régénérer après toute modif du contenu des questions :',
    ' *     node scripts/gen-questions-fallback.mjs            (depuis snapshot)',
    ' *     W1BIS_URL=<url> node scripts/gen-questions-fallback.mjs   (live)',
    ' * Vérifier la synchro :  node scripts/gen-questions-fallback.mjs --check',
    ' *',
    ' * L’habillage (icônes, sections, transitions, min/maxSelect, exclusive) est',
    ' * défini dans le script, pas dans Airtable. min/maxSelect sont CRITIQUES :',
    ' * W1bis ne les transmet pas, mergeQuestions (useQuestions.ts) les lit ici',
    ' * PAR ordre. L’ordre des options = ordre Airtable (option_index).',
    ' */',
    "import type { Question } from '~/types'",
    '',
    'export const QUESTIONS: Question[] = [',
    '',
  ].join('\n')

  return header + blocks.join('\n') + '\n]\n'
}

const { origin, questions } = await loadSource()
const validIcons = loadValidIconKinds()
const raw = build(questions, validIcons)
// Formate via la config Prettier du repo pour que le fichier reste stable
// face à `npm run lint:fix` / `format` (sinon --check dériverait).
const prettierCfg = (await prettier.resolveConfig(OUT)) ?? {}
const generated = await prettier.format(raw, { ...prettierCfg, filepath: OUT })

if (CHECK) {
  let current = ''
  try {
    current = readFileSync(OUT, 'utf8')
  } catch {
    console.error(OUT + " introuvable — lancer la génération d'abord.")
    process.exit(1)
  }
  if (current !== generated) {
    console.error(
      'DÉSYNCHRO : services/questions.ts diffère de la source (' + origin + '). ' +
        'Relancer : node scripts/gen-questions-fallback.mjs',
    )
    process.exit(1)
  }
  console.log('OK : services/questions.ts synchronisé avec ' + origin + ' (' + questions.length + ' questions).')
} else {
  writeFileSync(OUT, generated, 'utf8')
  console.log('OK : services/questions.ts généré depuis ' + origin + ' (' + questions.length + ' questions).')
}
