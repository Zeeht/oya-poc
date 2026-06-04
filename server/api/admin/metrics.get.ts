/**
 * GET /api/admin/metrics — KPI agrégés pour le dashboard admin Boris (V4.2).
 *
 * Auth KISS (POC) : header `x-admin-key` comparé à `runtimeConfig.adminKey`
 * (privé, jamais dans le bundle client). Fail-closed : clé absente côté env
 * OU côté requête → 403. Pas d'auth complète pour le POC (plan §9 V4.1).
 *
 * Source : **Airtable direct côté serveur** (décision 04/06 — pas de W11 n8n ;
 * précédent : `formations.get.ts`). Lectures idempotentes → `RETRY_READ`.
 * Tables/champs vérifiés sur le schéma live le 04/06 (zéro champ inventé) :
 *   - Responses `tblVSBDpd4r1AnwV7` : statut (pending|scored|emailed|purged), top_3 (links Jobs)
 *   - Users     `tbluHZbpr4yT5oFSE` : statut_consent (pending|confirmed|revoked|expired)
 *   - NPS       `tblY4wMCrOYIvl64y` : score (number 0-10), created_at (ISO)
 *   - Leads     `tbljrqnyhfITXNH4O` : kind (advisor|formations|early-email|questionnaire),
 *               email, statut (nouveau|traité|ignoré), created_at
 *   - Jobs      `tblXwQUEHkOOa2xMH` : nom_metier (résolution des IDs de top_3)
 *
 * Mode mock (`public.useN8nMocks=true`) : renvoie `mockAdminMetrics()` —
 * la clé admin reste exigée (même posture fail-closed qu'en réel).
 */
import { defineEventHandler, getHeader, createError } from 'h3'
import { adminMetricsSchema, type AdminMetrics } from '~/services/schemas'
import { mockAdminMetrics } from '../_mocks/adminMetrics'

const TABLES = {
  responses: 'tblVSBDpd4r1AnwV7',
  users: 'tbluHZbpr4yT5oFSE',
  nps: 'tblY4wMCrOYIvl64y',
  leads: 'tbljrqnyhfITXNH4O',
  jobs: 'tblXwQUEHkOOa2xMH',
  errors: 'tblSQjsyXDCd0xY6B',
} as const

interface AirtableRecord {
  id: string
  fields: Record<string, unknown>
}

/** Garde-fou pagination : 20 pages × 100 records — large pour le POC. */
const MAX_PAGES = 20

/**
 * Lit TOUS les records d'une table (pagination par `offset`), en ne demandant
 * que les champs utiles (`fields[]`) pour limiter la taille des réponses.
 */
const fetchAllRecords = async (
  apiKey: string,
  baseId: string,
  tableId: string,
  fields: string[],
): Promise<AirtableRecord[]> => {
  const records: AirtableRecord[] = []
  let offset: string | undefined
  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams()
    for (const f of fields) params.append('fields[]', f)
    params.set('pageSize', '100')
    if (offset) params.set('offset', offset)
    const res = await fetchWithRetry<{ records: AirtableRecord[]; offset?: string }>(
      `https://api.airtable.com/v0/${baseId}/${tableId}?${params.toString()}`,
      { headers: { Authorization: `Bearer ${apiKey}` }, timeout: 8000 },
      RETRY_READ,
    )
    records.push(...res.records)
    offset = res.offset
    if (!offset) break
  }
  return records
}

/** Taux a/b, null si b=0 (jamais de NaN dans le payload). */
const rate = (a: number, b: number): number | null => (b > 0 ? a / b : null)

export default defineEventHandler(async (event): Promise<AdminMetrics> => {
  const config = useRuntimeConfig(event)

  // ---- Auth fail-closed -------------------------------------------------
  const provided = getHeader(event, 'x-admin-key')
  if (!config.adminKey || !provided || provided !== config.adminKey) {
    throw createError({ statusCode: 403, statusMessage: 'Accès refusé' })
  }

  // ---- Mode mock ---------------------------------------------------------
  if (config.public.useN8nMocks) {
    return mockAdminMetrics()
  }

  const apiKey = config.airtableApiKey
  const baseId = config.airtableBaseId
  if (!apiKey) {
    throw createError({ statusCode: 503, statusMessage: 'Airtable non configuré' })
  }

  // ---- Lectures Airtable (parallèles, idempotentes) ----------------------
  let responses: AirtableRecord[]
  let users: AirtableRecord[]
  let nps: AirtableRecord[]
  let leads: AirtableRecord[]
  let jobs: AirtableRecord[]
  let errors: AirtableRecord[]
  try {
    ;[responses, users, nps, leads, jobs, errors] = await Promise.all([
      fetchAllRecords(apiKey, baseId, TABLES.responses, ['statut', 'top_3', 'user']),
      fetchAllRecords(apiKey, baseId, TABLES.users, ['statut_consent']),
      fetchAllRecords(apiKey, baseId, TABLES.nps, ['score', 'created_at']),
      fetchAllRecords(apiKey, baseId, TABLES.leads, ['kind', 'email', 'statut', 'created_at']),
      fetchAllRecords(apiKey, baseId, TABLES.jobs, ['nom_metier']),
      fetchAllRecords(apiKey, baseId, TABLES.errors, ['resolu']),
    ])
  } catch (err: unknown) {
    throw createError({
      statusCode: 502,
      statusMessage: err instanceof Error ? err.message : 'Erreur Airtable',
    })
  }

  // ---- KPI ----------------------------------------------------------------
  // Complété = tout sauf pending (un diagnostic purgé RGPD a été complété).
  const isCompleted = (r: AirtableRecord): boolean => {
    const s = r.fields.statut
    return s === 'scored' || s === 'emailed' || s === 'purged'
  }
  // Volume brut : compte les Responses (re-tests d'un même profil inclus).
  const diagnosticsCompleted = responses.filter(isCompleted).length

  // Profils DISTINCTS ayant complété au moins un diagnostic. Indispensable
  // pour le taux : un même user peut soumettre plusieurs fois (constaté en
  // données réelles : 14 responses pour 3 users → un taux responses/users
  // dépasserait 100 %).
  const completedUserIds = new Set<string>()
  for (const r of responses) {
    if (!isCompleted(r)) continue
    const u = r.fields.user
    if (Array.isArray(u) && typeof u[0] === 'string') completedUserIds.add(u[0])
  }
  const usersCompleted = completedUserIds.size

  // PROXY sessions : Users créés = questionnaires soumis (pas de visites —
  // décision 04/06, étiqueté comme proxy dans l'UI).
  const sessionsStarted = users.length
  const optInConfirmed = users.filter((u) => u.fields.statut_consent === 'confirmed').length

  const cutoff30d = Date.now() - 30 * 24 * 60 * 60 * 1000
  const npsRecent = nps.filter((n) => {
    const t = Date.parse(String(n.fields.created_at ?? ''))
    return Number.isFinite(t) && t >= cutoff30d && typeof n.fields.score === 'number'
  })
  const npsAverage30d =
    npsRecent.length > 0
      ? npsRecent.reduce((sum, n) => sum + (n.fields.score as number), 0) / npsRecent.length
      : null

  // ---- Top 3 métiers matchés (fréquence dans Responses.top_3) -------------
  const jobNameById = new Map(jobs.map((j) => [j.id, String(j.fields.nom_metier ?? '')]))
  const freq = new Map<string, number>()
  for (const r of responses) {
    const top3 = r.fields.top_3
    if (!Array.isArray(top3)) continue
    for (const jobId of top3) {
      if (typeof jobId !== 'string') continue
      freq.set(jobId, (freq.get(jobId) ?? 0) + 1)
    }
  }
  const topJobs = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([jobId, count]) => ({ title: jobNameById.get(jobId) || 'Métier inconnu', count }))

  // ---- Leads (15 derniers, anonymisés sauf email + date) ------------------
  const LEAD_KINDS = ['advisor', 'formations', 'early-email', 'questionnaire'] as const
  const LEAD_STATUTS = ['nouveau', 'traité', 'ignoré'] as const
  const sortedLeads = leads
    .map((l) => ({
      kind: l.fields.kind,
      email: typeof l.fields.email === 'string' ? l.fields.email : '',
      statut: LEAD_STATUTS.includes(l.fields.statut as (typeof LEAD_STATUTS)[number])
        ? (l.fields.statut as (typeof LEAD_STATUTS)[number])
        : null,
      createdAt: String(l.fields.created_at ?? ''),
    }))
    .filter((l): l is typeof l & { kind: (typeof LEAD_KINDS)[number] } =>
      LEAD_KINDS.includes(l.kind as (typeof LEAD_KINDS)[number]),
    )
    .sort((a, b) => Date.parse(b.createdAt || '0') - Date.parse(a.createdAt || '0'))

  const payload: AdminMetrics = {
    generatedAt: new Date().toISOString(),
    source: 'airtable',
    kpis: {
      diagnosticsCompleted,
      sessionsStarted,
      // Taux sur profils distincts (≤ 1 par construction), pas sur le volume.
      completionRate: rate(Math.min(usersCompleted, sessionsStarted), sessionsStarted),
      optInConfirmed,
      optInRate: rate(optInConfirmed, sessionsStarted),
      npsAverage30d,
      npsCount30d: npsRecent.length,
      // CE31.4 — dysfonctionnements visibles : erreurs back non résolues.
      // NB Airtable : checkbox décochée = champ ABSENT de fields → !== true.
      errorsOpen: errors.filter((e) => e.fields.resolu !== true).length,
    },
    topJobs,
    funnel: [
      { label: 'Questionnaires soumis', value: sessionsStarted },
      { label: 'Opt-in confirmés', value: optInConfirmed },
      // Profils distincts (pas le volume de responses) : funnel homogène
      // en « personnes » de bout en bout.
      { label: 'Profils diagnostiqués', value: usersCompleted },
      { label: 'Leads capturés', value: leads.length },
    ],
    leads: sortedLeads.slice(0, 15),
    leadsTotal: leads.length,
  }

  // Auto-validation : on ne renvoie jamais un payload hors contrat.
  const valid = adminMetricsSchema.safeParse(payload)
  if (!valid.success) {
    throw createError({ statusCode: 500, statusMessage: 'Agrégation métriques invalide' })
  }
  return valid.data
})
