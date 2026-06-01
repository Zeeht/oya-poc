/**
 * useResults — fetch des résultats par token via la route `server/api/results`
 * (qui relaie vers n8n WF3, ou retourne un mock si `useN8nMocks` est actif).
 *
 * Statuts gérés par le composable (cf. specs Notion WF3) :
 *   - 200 → résultats
 *   - 403 → opt-in pas encore confirmé
 *   - 404 → token inconnu
 *   - 410 → lien expiré (purge_date dépassée)
 */
import { ref } from 'vue'
import type { ResultsPayload } from '~/types'
import { resultsPayloadSchema } from '~/services/schemas'

export type ResultsStatus = 'idle' | 'loading' | 'ok' | 'pending-confirm' | 'expired' | 'not-found' | 'error'

export const useResults = () => {
  const status = ref<ResultsStatus>('idle')
  const data = ref<ResultsPayload | null>(null)
  const errorMessage = ref<string | null>(null)

  const fetchResults = async (token: string): Promise<void> => {
    status.value = 'loading'
    errorMessage.value = null
    data.value = null

    try {
      const res = await fetch(`/api/results?token=${encodeURIComponent(token)}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      })

      if (res.status === 403) {
        status.value = 'pending-confirm'
        return
      }
      if (res.status === 404) {
        status.value = 'not-found'
        return
      }
      if (res.status === 410) {
        status.value = 'expired'
        return
      }
      if (!res.ok) {
        status.value = 'error'
        errorMessage.value = `HTTP ${res.status}`
        return
      }

      const json: unknown = await res.json()
      const parsed = resultsPayloadSchema.safeParse(json)
      if (!parsed.success) {
        status.value = 'error'
        errorMessage.value = 'Réponse invalide du serveur.'
        return
      }
      data.value = parsed.data as ResultsPayload
      status.value = 'ok'
    } catch (err) {
      status.value = 'error'
      errorMessage.value = err instanceof Error ? err.message : 'Erreur réseau'
    }
  }

  return { status, data, errorMessage, fetchResults }
}
