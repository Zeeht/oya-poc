/**
 * useSubmission — identité de session + email saisi, persistés localement.
 *
 * - `sessionId` : UUID v4 généré une seule fois et conservé entre rechargements
 *   (clé `oya_session_v1`). Sert d'`id_session` côté W1 (upsert user idempotent).
 * - `email` : capturé en fin de questionnaire (page `/email`), conservé le temps
 *   du submit (clé `oya_email_v1`).
 *
 * NB : pas de donnée sensible au-delà de l'email ; nettoyé par `clear()` après
 * une soumission réussie pour ne pas traîner d'adresse en localStorage.
 */
import { ref } from 'vue'
import { uuidv4 } from '~/utils/uuid'

const SESSION_KEY = 'oya_session_v1'
const EMAIL_KEY = 'oya_email_v1'

const read = (key: string): string => {
  if (typeof window === 'undefined') return ''
  try {
    return window.localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

const write = (key: string, value: string): void => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // localStorage indisponible : on reste fonctionnel en mémoire pour la session.
  }
}

export const useSubmission = () => {
  // Génère le sessionId à la première lecture s'il n'existe pas encore.
  const ensureSessionId = (): string => {
    const existing = read(SESSION_KEY)
    if (existing) return existing
    const fresh = uuidv4()
    write(SESSION_KEY, fresh)
    return fresh
  }

  const sessionId = ref<string>(ensureSessionId())
  const email = ref<string>(read(EMAIL_KEY))

  const setEmail = (value: string): void => {
    email.value = value.trim()
    write(EMAIL_KEY, email.value)
  }

  const clear = (): void => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.removeItem(EMAIL_KEY)
      window.localStorage.removeItem(SESSION_KEY)
    } catch {
      // ignore
    }
  }

  return { sessionId, email, setEmail, clear }
}
