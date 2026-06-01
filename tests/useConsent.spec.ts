/**
 * Tests unitaires de `useConsent` — 2 cases obligatoires + 1 optionnelle.
 */
import { describe, it, expect } from 'vitest'
import { useConsent } from '../composables/useConsent'

describe('useConsent', () => {
  it("démarre avec toutes les cases décochées et ready=false", () => {
    const { c1, c2, c3, ready } = useConsent()
    expect(c1.value).toBe(false)
    expect(c2.value).toBe(false)
    expect(c3.value).toBe(false)
    expect(ready.value).toBe(false)
  })

  it("ready=false si une seule des 2 obligatoires est cochée", () => {
    const { c1, c2, ready } = useConsent()
    c1.value = true
    expect(ready.value).toBe(false)
    c2.value = true
    c1.value = false
    expect(ready.value).toBe(false)
  })

  it("ready=true uniquement quand les 2 obligatoires sont cochées", () => {
    const { c1, c2, c3, ready } = useConsent()
    c1.value = true
    c2.value = true
    expect(ready.value).toBe(true)
    // c3 (marketing) n'influence pas
    expect(c3.value).toBe(false)
  })

  it("toPayload reflète l'état des 3 cases", () => {
    const { c1, c2, c3, toPayload } = useConsent()
    c1.value = true
    c2.value = true
    c3.value = true
    expect(toPayload()).toEqual({
      consent_responses: true,
      consent_privacy: true,
      consent_marketing: true,
    })
  })
})
