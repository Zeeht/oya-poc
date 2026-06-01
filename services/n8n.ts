/**
 * Client typé pour les routes server/api/* qui relayent vers n8n.
 * → JAMAIS appelé depuis le navigateur sans passer par `/api/*`.
 *
 * Convention :
 *   - Toute fonction renvoie soit `{ ok: true, data }`, soit `{ ok: false, ... }`
 *     pour ne pas avoir à try/catch en chaîne dans les composants.
 */
import { submitPayloadSchema, type SubmitPayloadValid } from './schemas'

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string }

interface SubmitOk {
  status: 'ok'
  token: string
}

export const submitQuestionnaire = async (
  payload: SubmitPayloadValid,
): Promise<ApiResult<SubmitOk>> => {
  // Validation côté client AVANT envoi (cf. règle 4.5 README handoff).
  const parsed = submitPayloadSchema.safeParse(payload)
  if (!parsed.success) {
    return {
      ok: false,
      status: 422,
      message: parsed.error.issues.map((i) => i.message).join(', '),
    }
  }

  try {
    const res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    })
    const json = (await res.json()) as Partial<SubmitOk> & { message?: string }
    if (!res.ok) {
      return { ok: false, status: res.status, message: json.message ?? `HTTP ${res.status}` }
    }
    if (json.status !== 'ok' || typeof json.token !== 'string') {
      return { ok: false, status: 502, message: 'Réponse serveur inattendue' }
    }
    return { ok: true, data: { status: 'ok', token: json.token } }
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : 'Erreur réseau',
    }
  }
}

export const requestPurge = async (token: string): Promise<ApiResult<{ status: 'deleted' }>> => {
  try {
    const res = await fetch('/api/purge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
    const json = (await res.json()) as { status?: string; message?: string }
    if (!res.ok) {
      return { ok: false, status: res.status, message: json.message ?? `HTTP ${res.status}` }
    }
    if (json.status !== 'deleted') {
      return { ok: false, status: 502, message: 'Réponse serveur inattendue' }
    }
    return { ok: true, data: { status: 'deleted' } }
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : 'Erreur réseau',
    }
  }
}
