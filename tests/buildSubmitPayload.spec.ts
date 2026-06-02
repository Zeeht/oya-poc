/**
 * Tests du traducteur AnswersMap → payload W1.
 * Cible : la conversion id d'option → option_index (logique la plus fragile
 * du câblage front ↔ n8n).
 */
import { describe, it, expect } from 'vitest'
import { buildReponses, buildSubmitPayload } from '../utils/buildSubmitPayload'
import type { Question } from '../types'

const Q = (id: number, type: Question['type'], optionIds: string[]): Question =>
  ({
    id,
    ordre: id,
    section: 'Votre situation',
    type,
    title: `Question ${id}`,
    options: optionIds.map((oid) => ({ id: oid, label: oid, iconKind: 'briefcase' })),
  }) as Question

const QUESTIONS: Question[] = [
  Q(1, 'single', ['cdi', 'reconv', 'recherche']),
  Q(2, 'single', ['agri', 'resto', 'indus']),
  Q(4, 'multi', ['agri-tech', 'cuisine', 'logistic', 'none']),
]

describe('buildReponses', () => {
  it('mappe une réponse single sur le bon option_index', () => {
    const out = buildReponses({ 1: 'reconv' }, QUESTIONS)
    expect(out).toEqual([{ ordre: 1, option_index: 1 }])
  })

  it('émet une entrée par option pour un multi', () => {
    const out = buildReponses({ 4: ['cuisine', 'logistic'] }, QUESTIONS)
    expect(out).toEqual([
      { ordre: 4, option_index: 1 },
      { ordre: 4, option_index: 2 },
    ])
  })

  it('ignore les questions non répondues', () => {
    const out = buildReponses({ 2: 'agri' }, QUESTIONS)
    expect(out).toEqual([{ ordre: 2, option_index: 0 }])
  })

  it("ignore un id d'option inconnu (pas d'index -1)", () => {
    const out = buildReponses({ 1: 'option-fantome' }, QUESTIONS)
    expect(out).toEqual([])
  })

  it('préserve plusieurs questions dans l’ordre des QUESTIONS', () => {
    const out = buildReponses({ 4: ['none'], 1: 'cdi' }, QUESTIONS)
    expect(out).toEqual([
      { ordre: 1, option_index: 0 },
      { ordre: 4, option_index: 3 },
    ])
  })
})

describe('buildSubmitPayload', () => {
  it('assemble un payload conforme au contrat W1', () => {
    const payload = buildSubmitPayload({
      answers: { 1: 'cdi', 4: ['cuisine'] },
      questions: QUESTIONS,
      sessionId: 'a1b2c3d4-1234-4abc-8def-1234567890ab',
      email: 'jane@example.fr',
    })
    expect(payload.session_id).toBe('a1b2c3d4-1234-4abc-8def-1234567890ab')
    expect(payload.email).toBe('jane@example.fr')
    expect(payload.consent).toBe(true)
    expect(typeof payload.timestamp_client).toBe('string')
    expect(payload.reponses).toEqual([
      { ordre: 1, option_index: 0 },
      { ordre: 4, option_index: 1 },
    ])
  })
})
