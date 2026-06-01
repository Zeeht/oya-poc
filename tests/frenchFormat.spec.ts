/** Tests du formatter FR (CountUp). */
import { describe, it, expect } from 'vitest'
import { formatFr, NBSP } from '../utils/frenchFormat'

describe('formatFr', () => {
  it("formatte un entier avec espace insécable par défaut", () => {
    // NBSP exposé comme constante pour éviter les ambiguïtés copier-coller.
    expect(formatFr(3500000)).toBe(['3', '500', '000'].join(NBSP))
  })
  it("supporte un séparateur custom (espace simple)", () => {
    expect(formatFr(3500000, 0, ' ')).toBe('3 500 000')
  })
  it("formatte un décimal avec virgule", () => {
    expect(formatFr(3.5, 1)).toBe('3,5')
  })
  it("arrondit quand decimals=0", () => {
    expect(formatFr(86.7, 0)).toBe('87')
  })
  it("supporte un séparateur custom point", () => {
    expect(formatFr(1000, 0, '.')).toBe('1.000')
  })
  it("garde 0 comme '0'", () => {
    expect(formatFr(0)).toBe('0')
  })
})
