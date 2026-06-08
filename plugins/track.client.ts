/**
 * plugins/track.client.ts — supervision front anonyme (CE27.3).
 *
 * Capte les incidents front et les envoie à `POST /api/track` (qui persiste
 * les erreurs dans Airtable `Errors`, côté serveur). Optionnellement, relaie
 * vers Sentry si le loader est présent (`window.Sentry`).
 *
 * Sources captées :
 *   - erreurs Vue        → `vueApp.config.errorHandler`
 *   - erreurs JS globales → `window.onerror`
 *   - promesses rejetées  → `unhandledrejection`
 *
 * Jalons volontaires : `useNuxtApp().$track('event', 'submit_ok')` depuis le code.
 *
 * Garanties :
 *   - **Anonyme** : aucune PII émise. On tronque le message et on masque toute
 *     adresse e-mail par précaution (le schéma serveur re-borne de toute façon).
 *   - **Silencieux** : `sendBeacon` (sinon `fetch` keepalive), fire-and-forget,
 *     jamais d'exception propagée — la télémétrie ne casse pas l'UX.
 *   - **Sans dépendance** : Sentry est optionnel (loader CDN piloté par env) ;
 *     en son absence, le plugin fonctionne sur le seul canal Nuxt→Airtable.
 */
import { defineNuxtPlugin, useRuntimeConfig } from '#app'

type TrackKind = 'error' | 'event'

interface TrackPayload {
  kind: TrackKind
  name: string
  message?: string
  path?: string
}

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi

/** Tronque + masque toute adresse e-mail (anti-PII défensif). */
const sanitize = (input: unknown, max = 480): string =>
  String(input ?? '')
    .replace(EMAIL_RE, '[email]')
    .slice(0, max)

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()

  // --- Sentry optionnel : loader CDN piloté par env (zéro dépendance npm) ----
  // Ajouter `sentryLoaderUrl` dans nuxt.config (runtimeConfig.public) + l'env
  // `NUXT_PUBLIC_SENTRY_LOADER_URL=https://js.sentry-cdn.com/<clé>.min.js`.
  // En son absence, ce bloc est inerte.
  const sentryLoaderUrl = (config.public as Record<string, unknown>).sentryLoaderUrl as
    | string
    | undefined
  if (sentryLoaderUrl && !document.querySelector('script[data-sentry-loader]')) {
    const s = document.createElement('script')
    s.src = sentryLoaderUrl
    s.crossOrigin = 'anonymous'
    s.defer = true
    s.setAttribute('data-sentry-loader', '1')
    document.head.appendChild(s)
  }

  const currentPath = (): string => {
    try {
      return window.location?.pathname?.slice(0, 200) ?? ''
    } catch {
      return ''
    }
  }

  /** Envoi fire-and-forget vers /api/track. N'échoue jamais bruyamment. */
  const send = (p: TrackPayload): void => {
    try {
      const body = JSON.stringify({
        kind: p.kind,
        name: sanitize(p.name, 80),
        message: p.message ? sanitize(p.message) : undefined,
        path: p.path ?? currentPath(),
      })
      const hasBeacon =
        typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function'
      if (hasBeacon) {
        navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))
      } else {
        void fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: true,
        }).catch(() => {})
      }
    } catch {
      /* la supervision ne casse jamais l'expérience */
    }
  }

  /** Relais Sentry si le loader est chargé (sinon no-op). */
  const toSentry = (err: unknown): void => {
    try {
      const S = (window as unknown as { Sentry?: { captureException?: (e: unknown) => void } })
        .Sentry
      S?.captureException?.(err)
    } catch {
      /* no-op */
    }
  }

  // --- Erreurs Vue ----------------------------------------------------------
  nuxtApp.vueApp.config.errorHandler = (err) => {
    const message =
      err instanceof Error ? `${err.name}: ${err.message}` : 'Erreur Vue non typée'
    send({ kind: 'error', name: 'vue_error', message })
    toSentry(err)
    if (import.meta.dev) console.error('[track] vue_error', err)
  }

  // --- Erreurs globales window ---------------------------------------------
  window.addEventListener('error', (e: ErrorEvent) => {
    send({ kind: 'error', name: 'window_error', message: e.message })
    toSentry(e.error ?? e.message)
  })

  window.addEventListener('unhandledrejection', (e: PromiseRejectionEvent) => {
    const reason = e.reason
    const message = reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason)
    send({ kind: 'error', name: 'unhandled_rejection', message })
    toSentry(reason)
  })

  // --- API publique : jalons volontaires ------------------------------------
  // Usage : const { $track } = useNuxtApp(); $track('event', 'submit_ok')
  const track = (kind: TrackKind, name: string, message?: string): void =>
    send({ kind, name, message })

  return { provide: { track } }
})
