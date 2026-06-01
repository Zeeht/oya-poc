/**
 * Tests unitaires des schémas Zod partagés.
 * Cible : valider les contrats avec n8n (submit, results, purge).
 */
import { describe, it, expect } from 'vitest'
import {
  submitPayloadSchema,
  resultsPayloadSchema,
  purgePayloadSchema,
  emailSchema,
} from '../services/schemas'
import { mockResultsPayload } from '../server/api/_mocks/results'

const VALID_UUID = 'a1b2c3d4-1234-4abc-8def-1234567890ab'

describe('submitPayloadSchema', () => {
  it("accepte un payload nominal", () => {
    const r = submitPayloadSchema.safeParse({
      idSession: VALID_UUID,
      email: 'jane@example.fr',
      reponses: { 1: 'cdi', 2: 'agri', 4: ['cuisine', 'logistic'] },
    })
    expect(r.success).toBe(true)
  })

  it("rejette un email invalide", () => {
    const r = submitPayloadSchema.safeParse({
      idSession: VALID_UUID,
      email: 'pas-un-email',
      reponses: { 1: 'cdi' },
    })
    expect(r.success).toBe(false)
  })

  it("rejette un idSession non-UUID", () => {
    const r = submitPayloadSchema.safeParse({
      idSession: 'pas-un-uuid',
      email: 'jane@example.fr',
      reponses: { 1: 'cdi' },
    })
    expect(r.success).toBe(false)
  })

  it("rejette un objet de réponses vide", () => {
    const r = submitPayloadSchema.safeParse({
      idSession: VALID_UUID,
      email: 'jane@example.fr',
      reponses: {},
    })
    expect(r.success).toBe(false)
  })

  it("rejette un tableau multi vide", () => {
    const r = submitPayloadSchema.safeParse({
      idSession: VALID_UUID,
      email: 'jane@example.fr',
      reponses: { 4: [] },
    })
    expect(r.success).toBe(false)
  })

  it("rejette une clé non numérique", () => {
    const r = submitPayloadSchema.safeParse({
      idSession: VALID_UUID,
      email: 'jane@example.fr',
      reponses: { 'q-pas-num': 'cdi' },
    })
    expect(r.success).toBe(false)
  })
})

describe('resultsPayloadSchema', () => {
  it("accepte le mock par défaut", () => {
    const r = resultsPayloadSchema.safeParse(mockResultsPayload)
    expect(r.success).toBe(true)
  })

  it("rejette un payload avec 2 métiers (il en faut 3)", () => {
    const truncated = {
      ...mockResultsPayload,
      metiers: mockResultsPayload.metiers.slice(0, 2),
    }
    const r = resultsPayloadSchema.safeParse(truncated)
    expect(r.success).toBe(false)
  })

  it("rejette un score hors 0–100", () => {
    const broken = {
      ...mockResultsPayload,
      metiers: [
        { ...mockResultsPayload.metiers[0], score: 150 },
        mockResultsPayload.metiers[1],
        mockResultsPayload.metiers[2],
      ],
    }
    const r = resultsPayloadSchema.safeParse(broken)
    expect(r.success).toBe(false)
  })
})

describe('purgePayloadSchema', () => {
  it('accepte un token UUID', () => {
    expect(purgePayloadSchema.safeParse({ token: VALID_UUID }).success).toBe(true)
  })
  it('rejette une chaîne quelconque', () => {
    expect(purgePayloadSchema.safeParse({ token: 'abc' }).success).toBe(false)
  })
})

describe('emailSchema', () => {
  it.each([
    ['jane@example.fr', true],
    ['  jane@example.fr  ', true],
    ['pas-un-email', false],
    ['jane@', false],
    ['', false],
  ])('email %j → valide %s', (input, expected) => {
    expect(emailSchema.safeParse(input).success).toBe(expected)
  })
})
