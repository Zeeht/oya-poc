/**
 * useConsent — état du consentement RGPD (E2).
 *
 * Trois cases :
 *   - c1 : exploitation des réponses (obligatoire)
 *   - c2 : politique de confidentialité (obligatoire)
 *   - c3 : opt-in marketing (optionnel)
 *
 * `ready` est true ssi c1 ET c2.
 */
import { computed, ref } from 'vue'

export const useConsent = () => {
  const c1 = ref(false)
  const c2 = ref(false)
  const c3 = ref(false)

  const ready = computed(() => c1.value && c2.value)

  /** Snapshot pour le payload submit (le marketing est optionnel). */
  const toPayload = () => ({
    consent_responses: c1.value,
    consent_privacy: c2.value,
    consent_marketing: c3.value,
  })

  return { c1, c2, c3, ready, toPayload }
}
