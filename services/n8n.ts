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
  /** W1 le renvoie mais le front n'en a pas besoin : le token part par email. */
  session_id?: string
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
    // W1 renvoie { status:'ok', session_id, redirect } — aucun token attendu ici.
    if (json.status !== 'ok') {
      return { ok: false, status: 502, message: 'Réponse serveur inattendue' }
    }
    return { ok: true, data: { status: 'ok', session_id: json.session_id } }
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

/**
 * Envoie les résultats par email à la demande (bouton de la page résultats).
 * Relais vers n8n W8 via `/api/send-results`. `token` identifie la session
 * (donc le diagnostic) ; `email` est l'adresse de destination saisie.
 */
export const sendResultsByEmail = async (
  token: string,
  email: string,
): Promise<ApiResult<{ status: 'sent' }>> => {
  try {
    const res = await fetch('/api/send-results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, email }),
    })
    const json = (await res.json()) as { status?: string; message?: string }
    if (!res.ok) {
      return { ok: false, status: res.status, message: json.message ?? `HTTP ${res.status}` }
    }
    if (json.status !== 'sent') {
      return { ok: false, status: 502, message: 'Réponse serveur inattendue' }
    }
    return { ok: true, data: { status: 'sent' } }
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : 'Erreur réseau',
    }
  }
}
