/**
 * Tests de la fusion WF1 (contenu/ordre) ↔ habillage local (iconKind/section/id).
 * Cible : garantir que l'ORDRE WF1 fait autorité → l'option_index envoyé à W1
 * suit Airtable, même si l'ordre local diffère (lève le couplage d'ordre).
 */
import { describe, it, expect } from 'vitest'
import { mergeQuestions } from '../composables/useQuestions'
import { buildReponses } from '../utils/buildSubmitPayload'
import type { Question } from '../types'

const local: Question[] = [
  {
    id: 1,
    ordre: 1,
    section: 'Votre situation',
    type: 'single',
    title: 'Titre local 1',
    options: [
      { id: 'cdi', label: 'CDI', iconKind: 'briefcase' },
      { id: 'reconv', label: 'Reconversion', iconKind: 'refresh' },
    ],
  } as Question,
]

describe('mergeQuestions', () => {
  it("prend l'ordre + le titre + les options de WF1, l'habillage du local", () => {
    // WF1 inverse l'ordre des options par rapport au local.
    const wf1 = [
      {
        ordre: 1,
        texte_question: 'Titre Airtable 1',
        type: 'single',
        options: [{ label: 'Reconversion' }, { label: 'CDI' }],
      },
    ]
    const q0 = mergeQuestions(wf1, local)[0]!
    expect(q0.title).toBe('Titre Airtable 1') // WF1 fait autorité sur le contenu
    expect(q0.section).toBe('Votre situation') // habillage local
    expect(q0.options.map((o) => o.label)).toEqual(['Reconversion', 'CDI']) // ordre WF1
    // id/iconKind empruntés par POSITION au local
    expect(q0.options[0]).toMatchObject({ id: 'cdi', iconKind: 'briefcase' })
  })

  it("l'option_index suit l'ordre WF1 (et non l'ordre local)", () => {
    const wf1 = [
      {
        ordre: 1,
        texte_question: 'Q1',
        type: 'single',
        options: [{ label: 'Reconversion' }, { label: 'CDI' }],
      },
    ]
    const merged = mergeQuestions(wf1, local)
    // L'utilisateur choisit l'option en position 0 (id emprunté = 'cdi').
    const chosenId = merged[0]!.options[0]!.id
    const reponses = buildReponses({ 1: chosenId }, merged)
    expect(reponses).toEqual([{ ordre: 1, option_index: 0 }])
  })

  it('gère une option WF1 sans correspondance locale (id synthétisé)', () => {
    const wf1 = [
      {
        ordre: 1,
        texte_question: 'Q1',
        type: 'single',
        options: [{ label: 'CDI' }, { label: 'Nouvelle option' }, { label: 'Troisième' }],
      },
    ]
    const merged = mergeQuestions(wf1, local)
    expect(merged[0]!.options[2]).toMatchObject({ id: 'q1-opt2', iconKind: 'dot' })
  })
})
