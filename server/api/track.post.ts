/**
 * POST /api/track — supervision front anonyme (CE27.3).
 *
 * Reçoit un événement STRICTEMENT anonyme du plugin client
 * `plugins/track.client.ts` (erreur Vue / window.onerror / unhandledrejection,
 * ou jalon de parcours volontaire) et persiste les INCIDENTS dans la table
 * Airtable `Errors` (même base, écriture directe côté serveur — précédent
 * `admin/metrics.get.ts` : la clé API ne fuit jamais au navigateur).
 *
 * Choix de conception :
 *  - **Anonymat** : le schéma Zod interdit toute PII ; on tronque encore avant
 *    écriture. Aucun email, aucune réponse utilisateur.
 *  - **Seuls les `kind:'error'` sont écrits** dans `Errors`. Les `kind:'event'`
 *    (jalons type `submit_ok`) sont acceptés (200) mais NON persistés : sinon ils
 *    gonfleraient le KPI `errorsOpen` du dashboard /admin (CE31.4). Ils restent
 *    visibles côté Sentry (cf. plugin client).
 *  - **Fail-soft** : la télémétrie ne doit JAMAIS casser l'UX. Toute erreur
 *    d'écriture est avalée → on répond toujours `{ ok: true }`.
 *  - Filtre d'origine en prod, comme /api/submit et /api/nps (CE20.2).
 */
import { defineEventHandler, readBody, getHeader, createError } from 'h3'
import { trackEventSchema } from '~/services/schemas'

/** Table Errors de la base live (vérifié 04/06 — cf. admin/metrics.get.ts). */
const ERRORS_TABLE = 'tblSQjsyXDCd0xY6B'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = trackEventSchema.safeParse(body)
  if (!parsed.success) {
    // Entrée malformée : on refuse explicitement (pas de bruit en base).
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  const config = useRuntimeConfig(event)

  // Filtre d'origine en prod (mocks off) : on n'accepte que notre propre front.
  if (!config.public.useN8nMocks) {
    const origin =
      (getHeader(event, 'origin') as string | undefined) ??
      (getHeader(event, 'referer') as string | undefined) ??
      ''
    if (!origin || !origin.startsWith(config.public.frontBaseUrl)) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }
  }

  const ev = parsed.data

  // En mock, ou pour les simples jalons, ou si Airtable n'est pas configuré :
  // on acquitte sans écrire (la supervision Sentry reste active côté client).
  if (config.public.useN8nMocks || ev.kind !== 'error' || !config.airtableApiKey) {
    return { ok: true }
  }

  // Écriture de l'incident dans Errors — fail-soft (jamais d'erreur renvoyée).
  // `source` est laissé vide (le single-select live n'a pas de choix « front » ;
  // l'origine est portée par le payload). `resolu` reste décoché (= incident
  // ouvert → compté par errorsOpen du dashboard, CE31.4).
  try {
    const payload = JSON.stringify({
      origin: 'front',
      name: ev.name,
      message: ev.message ?? '',
      path: ev.path ?? '',
      ts: new Date().toISOString(),
    })
    await fetchWithRetry<unknown>(
      `https://api.airtable.com/v0/${config.airtableBaseId}/${ERRORS_TABLE}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.airtableApiKey}`,
          'Content-Type': 'application/json',
        },
        body: { records: [{ fields: { payload } }] },
        timeout: 6000,
      },
      RETRY_WRITE_SAFE,
    )
  } catch {
    // Avalé volontairement : la télémétrie ne casse jamais l'expérience.
  }

  return { ok: true }
})
