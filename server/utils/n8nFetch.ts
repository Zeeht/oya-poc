/**
 * fetchWithRetry — wrapper de résilience autour de `$fetch` pour les appels
 * Nuxt(server) → n8n. (V1 robustesse #2.)
 *
 * Principe (IMPORTANT) :
 *   - Le hop fragile est Nuxt → n8n (n8n local/VPS peut être lent ou indisponible).
 *   - On NE retente JAMAIS aveuglément : retenter un POST à effet de bord après un
 *     TIMEOUT (où n8n a peut-être déjà traité la requête) créerait un diagnostic /
 *     un email / un lead EN DOUBLE. C'est pire que l'échec.
 *
 * Deux profils de retry :
 *   - LECTURE idempotente (`retryRead`)        → retry sur réseau + timeout + 5xx.
 *   - ÉCRITURE non idempotente (`retryWriteSafe`) → retry UNIQUEMENT si la requête
 *     n'a jamais atteint n8n (connexion refusée / DNS). Jamais sur timeout / 5xx.
 *
 * `$fetch` (ofetch) est global dans le contexte Nitro ; ce module est
 * auto-importé par Nuxt depuis `server/utils/`.
 */
import type { FetchOptions } from 'ofetch'

export interface RetryPolicy {
  /** Nombre de tentatives SUPPLÉMENTAIRES (au-delà de la première). */
  retries: number
  /** Délai de base du backoff exponentiel, en ms. */
  baseDelayMs: number
  /** Plafond du backoff, en ms. */
  maxDelayMs: number
  /** Décide si une erreur justifie une nouvelle tentative. */
  shouldRetry: (err: unknown) => boolean
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

/** Extrait un code HTTP d'une erreur ofetch/h3, ou `undefined` si pas de réponse. */
const statusOf = (err: unknown): number | undefined => {
  const e = err as { statusCode?: number; response?: { status?: number } }
  return e?.statusCode ?? e?.response?.status
}

/** Code d'erreur système (Node) éventuel, au niveau racine ou dans `cause`. */
const errorCode = (err: unknown): string | undefined => {
  const e = err as { code?: string; cause?: { code?: string } }
  return e?.code ?? e?.cause?.code
}

/**
 * Codes prouvant que la connexion n'a JAMAIS été établie (la requête n'a pas
 * pu être traitée par n8n). On reste volontairement strict : on exclut les
 * codes ambigus (ECONNRESET, etc.) qui pourraient survenir APRÈS traitement.
 */
const NEVER_REACHED_CODES = new Set<string>(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN'])

/**
 * LECTURE idempotente : on peut rejouer sans risque.
 * Retry sur erreur réseau, timeout, et 5xx transitoires. Jamais sur 4xx
 * (403 opt-in non confirmé, 404 token inconnu, 410 expiré = déterministes).
 */
export const retryReadPredicate = (err: unknown): boolean => {
  const s = statusOf(err)
  if (s === undefined) return true
  return s >= 500 && s < 600
}

/**
 * ÉCRITURE à effet de bord : conservateur par défaut. On ne rejoue QUE si on a
 * la PREUVE que la requête n'a jamais atteint n8n (connexion refusée / DNS).
 * Tout le reste — réponse HTTP reçue, timeout/abort, code ambigu, erreur non
 * classée — n'est PAS rejoué : l'opération a pu aboutir → rejouer = doublon
 * (email, diagnostic, lead).
 */
export const retryWriteSafePredicate = (err: unknown): boolean => {
  if (statusOf(err) !== undefined) return false
  const code = errorCode(err)
  return code !== undefined && NEVER_REACHED_CODES.has(code)
}

export const RETRY_READ: RetryPolicy = {
  retries: 2,
  baseDelayMs: 250,
  maxDelayMs: 1500,
  shouldRetry: retryReadPredicate,
}

export const RETRY_WRITE_SAFE: RetryPolicy = {
  retries: 1,
  baseDelayMs: 300,
  maxDelayMs: 600,
  shouldRetry: retryWriteSafePredicate,
}

/**
 * Appelle `$fetch<T>(url, options)` avec retry + backoff exponentiel + jitter.
 * Relance la dernière erreur si toutes les tentatives échouent (le handler
 * appelant conserve sa logique de mapping d'erreurs : 4xx métier, 502, etc.).
 */
export const fetchWithRetry = async <T>(
  url: string,
  options: FetchOptions<'json'>,
  policy: RetryPolicy = RETRY_READ,
): Promise<T> => {
  let attempt = 0
  for (;;) {
    try {
      // `options` (ofetch FetchOptions) a un `method: string` plus large que le
      // type attendu par $fetch (Nitro). Cast localise : contrat runtime identique.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (await ($fetch as any)(url, options)) as T
    } catch (err) {
      attempt += 1
      if (attempt > policy.retries || !policy.shouldRetry(err)) throw err
      const backoff = Math.min(policy.maxDelayMs, policy.baseDelayMs * 2 ** (attempt - 1))
      const jitter = Math.random() * backoff * 0.3
      await sleep(backoff + jitter)
    }
  }
}
