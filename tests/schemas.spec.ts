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
  const base = {
    session_id: VALID_UUID,
    email: 'jane@example.fr',
    consent: true,
    timestamp_client: '2026-06-01T10:00:00.000Z',
  }

  it("accepte un payload nominal (reponses en tableau {ordre, option_index})", () => {
    const r = submitPayloadSchema.safeParse({
      ...base,
      reponses: [
        { ordre: 1, option_index: 0 },
        { ordre: 2, option_index: 0 },
        { ordre: 4, option_index: 1 },
        { ordre: 4, option_index: 2 },
      ],
    })
    expect(r.success).toBe(true)
  })

  it("rejette un email invalide", () => {
    const r = submitPayloadSchema.safeParse({
      ...base,
      email: 'pas-un-email',
      reponses: [{ ordre: 1, option_index: 0 }],
    })
    expect(r.success).toBe(false)
  })

  it("rejette un session_id non-UUID", () => {
    const r = submitPayloadSchema.safeParse({
      ...base,
      session_id: 'pas-un-uuid',
      reponses: [{ ordre: 1, option_index: 0 }],
    })
    expect(r.success).toBe(false)
  })

  it("rejette un tableau de réponses vide", () => {
    const r = submitPayloadSchema.safeParse({ ...base, reponses: [] })
    expect(r.success).toBe(false)
  })

  it("rejette un option_index négatif", () => {
    const r = submitPayloadSchema.safeParse({
      ...base,
      reponses: [{ ordre: 1, option_index: -1 }],
    })
    expect(r.success).toBe(false)
  })

  it("rejette une réponse sans ordre", () => {
    const r = submitPayloadSchema.safeParse({
      ...base,
      reponses: [{ option_index: 0 }],
    })
    expect(r.success).toBe(false)
  })

  it("rejette consent absent", () => {
    const r = submitPayloadSchema.safeParse({
      session_id: VALID_UUID,
      email: 'jane@example.fr',
      timestamp_client: '2026-06-01T10:00:00.000Z',
      reponses: [{ ordre: 1, option_index: 0 }],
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
