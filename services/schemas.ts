/**
 * Schemas Zod partagés client + serveur (cf. règle 4.5 du README handoff :
 * « Validation des entrées côté serveur ET côté client »).
 *
 * - Le front valide avant POST pour donner du feedback immédiat
 * - Les routes `server/api/` revalident avant de relayer vers n8n
 * - Les types TS sont dérivés (`z.infer<...>`), pas dupliqués
 */

import { z } from 'zod'

/* ------------------------------------------------------------------ */
/*  Soumission questionnaire (POST /api/submit → n8n WF2)              */
/* ------------------------------------------------------------------ */

/**
 * Une réponse atomique telle que W1 la lit : { ordre, option_index }.
 * `reponses` est un TABLEAU (une entrée par option cochée), PAS une map —
 * contrat dicté par le workflow n8n W1 (testé). La conversion depuis
 * l'AnswersMap front est faite par `utils/buildSubmitPayload.ts`.
 */
const reponseItemSchema = z.object({
  ordre: z.number().int().positive(),
  option_index: z.number().int().min(0),
})

export const submitPayloadSchema = z.object({
  session_id: z.string().uuid(),
  email: z.string().email().max(254),
  consent: z.boolean(),
  timestamp_client: z.string().datetime({ offset: true }).or(z.string()),
  reponses: z.array(reponseItemSchema).min(1, 'Au moins une réponse est requise'),
})

export type SubmitPayloadValid = z.infer<typeof submitPayloadSchema>

/* ------------------------------------------------------------------ */
/*  Questions (GET /api/questions → n8n WF1 /oya-questions)            */
/* ------------------------------------------------------------------ */

/**
 * Contrat WF1 : payload minimal et ordonné (tags/effects strippés côté n8n).
 * `type` reste un string libre (valeur Airtable) — la coercition vers
 * QuestionType + l'enrichissement iconKind/section se font à la jointure
 * locale (cf. `composables/useQuestions.ts`).
 */
export const wf1QuestionSchema = z.object({
  ordre: z.number().int().positive(),
  texte_question: z.string(),
  type: z.string(),
  options: z.array(z.object({ label: z.string() })),
})

export const wf1QuestionsResponseSchema = z.object({
  questions: z.array(wf1QuestionSchema),
})

export type Wf1Question = z.infer<typeof wf1QuestionSchema>

/* ------------------------------------------------------------------ */
/*  Résultats (GET /api/results → n8n WF3)                             */
/* ------------------------------------------------------------------ */

const marketKindSchema = z.enum(['tension', 'growth', 'emerging', 'stable'])
const metierIconKindSchema = z.enum(['project', 'network', 'kitchen', 'field', 'logistic'])

const metierResultSchema = z.object({
  rank: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  score: z.number().int().min(0).max(100),
  title: z.string().min(1),
  family: z.string().min(1),
  iconKind: metierIconKindSchema,
  market: z.object({
    kind: marketKindSchema,
    label: z.string().min(1),
  }),
  description: z.string(),
  strengths: z.array(z.string()),
  // `gaps`/`formationsHint` peuvent être vides (rang 2/3, métier sans formation).
  gaps: z.array(z.string()),
  formationsHint: z.string(),
})

/**
 * Plan d'action 90 jours (V2.1) — 6 phases de 2 semaines.
 * Optionnel et rétrocompatible : absent du payload W3 actuel, le front le
 * dérive alors de façon déterministe (`services/actionPlan.ts`).
 */
const actionItemSchema = z.object({
  label: z.string().min(1),
})

export const actionPlanWeekSchema = z.object({
  weekRange: z.string().min(1),
  focus: z.string().min(1),
  actions: z.array(actionItemSchema).min(1),
})

/** Contrat front (E5) de base — V1, sans le plan d'action. */
const baseResultsPayloadSchema = z.object({
  generatedAt: z.string().datetime({ offset: true }).or(z.string()),
  filters: z.array(z.string()),
  metiers: z.tuple([metierResultSchema, metierResultSchema, metierResultSchema]),
  narration: z.string().optional(),
})

/**
 * Contrat front (E5). `iconKind` est dérivé côté serveur depuis `family`.
 * V2.1 : étendu via `.extend()` (pas de mutation du schéma de base) avec le
 * plan d'action optionnel → les specs existantes restent vertes.
 */
export const resultsPayloadSchema = baseResultsPayloadSchema.extend({
  actionPlan: z.array(actionPlanWeekSchema).optional(),
})

export type ResultsPayloadValid = z.infer<typeof resultsPayloadSchema>

/**
 * Contrat brut renvoyé par W3 (`/oya-results`) : identique au front MAIS
 * SANS `iconKind` (déduit du `family` par `server/api/results.get.ts`).
 * Tolérant : `market.kind` accepte les 3 valeurs réellement émises par W3.
 */
const w3MetierSchema = z.object({
  rank: z.number().int().min(1).max(3),
  score: z.number().int().min(0).max(100),
  title: z.string().min(1),
  family: z.string(),
  market: z.object({ kind: marketKindSchema, label: z.string() }),
  description: z.string(),
  gaps: z.array(z.string()),
  formationsHint: z.string(),
  strengths: z.array(z.string()).optional(),
})

export const w3ResultsSchema = z.object({
  generatedAt: z.string(),
  filters: z.array(z.string()),
  narration: z.string().optional(),
  metiers: z.array(w3MetierSchema).min(1).max(3),
  // V2.1 — si W3 envoie un jour un plan d'action, il est relayé tel quel
  // (sinon le front dérive le plan localement, cf. services/actionPlan.ts).
  actionPlan: z.array(actionPlanWeekSchema).optional(),
})

export type W3Results = z.infer<typeof w3ResultsSchema>

/* ------------------------------------------------------------------ */
/*  Réponses serveur génériques                                        */
/* ------------------------------------------------------------------ */

/**
 * Réponse de W1 au submit. ⚠️ W1 ne renvoie PAS de token au navigateur :
 * le token de session part par EMAIL (lien double opt-in). Le front se
 * contente de `status: 'ok'` pour rediriger vers « vérifiez votre email ».
 * `session_id` et `redirect` sont renvoyés par W1 mais optionnels côté front.
 */
export const submitResponseSchema = z.object({
  status: z.literal('ok'),
  session_id: z.string().optional(),
  redirect: z.string().optional(),
})

export const errorResponseSchema = z.object({
  status: z.literal('error'),
  message: z.string(),
})

/* ------------------------------------------------------------------ */
/*  Email côté formulaire (E5 capture)                                 */
/* ------------------------------------------------------------------ */

export const emailSchema = z.string().trim().email().max(254)

/* ------------------------------------------------------------------ */
/*  Confirmation opt-in pilotée par le front (E → /api/confirm → W4)   */
/* ------------------------------------------------------------------ */

/**
 * Réponse de W4 (confirmation double opt-in), désormais en JSON simple :
 * le front lit ce statut et redirige lui-même (plus de redirect n8n).
 *   - confirmed : opt-in validé (ou déjà confirmé) → page résultats
 *   - expired   : lien > 24h → page lien expiré
 *   - invalid   : token inconnu → page lien invalide
 */
export const confirmResponseSchema = z.object({
  status: z.enum(['confirmed', 'expired', 'invalid']),
})

export type ConfirmStatus = z.infer<typeof confirmResponseSchema>['status']

/* ------------------------------------------------------------------ */
/*  Envoi des résultats par email à la demande (E5 → n8n W8)           */
/* ------------------------------------------------------------------ */

/** Demande d'envoi des résultats par email depuis la page résultats. */
export const sendResultsPayloadSchema = z.object({
  token: z.string().uuid(),
  email: emailSchema,
})

export type SendResultsPayloadValid = z.infer<typeof sendResultsPayloadSchema>

/* ------------------------------------------------------------------ */
/*  Leads (CTA conseiller, Cols Verts, formations, capture anticipée)  */
/* ------------------------------------------------------------------ */

/**
 * Leads « actifs » : la personne DEMANDE explicitement quelque chose, avec un
 * consentement RGPD obligatoire. Deux variantes (relayées vers n8n `/oya-lead`) :
 *   - `advisor`    : être rappelée par un conseiller (nom + email requis ; téléphone optionnel).
 *   - `formations` : recevoir par email les infos d'une formation (email requis).
 *
 * MAJ 03/06/2026 : `email` est désormais OBLIGATOIRE sur `advisor` (avant : email
 * OU téléphone). Raison : n8n W9 rattache chaque lead à un compte par email pour
 * la purge RGPD. `telephone` reste un complément facultatif.
 * CE19.1 (règle métier paramétrée).
 *
 * NB : les leads « passifs » (kind=questionnaire) ne passent PAS par ici — ils
 * sont créés côté n8n à la confirmation du double opt-in (cf. LEAD_CAPTURE_BRIEF).
 */
const advisorLeadSchema = z.object({
  kind: z.literal('advisor'),
  nom: z.string().trim().min(1, 'Merci d’indiquer votre nom.').max(120),
  email: emailSchema, // requis (MAJ 03/06) : rattachement RGPD du lead au compte
  telephone: z.string().trim().min(6, 'Numéro trop court.').max(30).optional(),
  message: z.string().max(2000).optional(),
  consent: z.literal(true),
})

const formationLeadSchema = z.object({
  kind: z.literal('formations'),
  formationNom: z.string().trim().min(1).max(200),
  email: emailSchema, // requis : c'est l'adresse d'envoi du mail d'info
  nom: z.string().trim().max(120).optional(),
  consent: z.literal(true),
})

// MAJ 03/06 : email obligatoire sur les deux variantes → le superRefine
// « email OU téléphone » n'est plus nécessaire (la validation est portée par
// les schémas eux-mêmes). Union discriminée directe.
export const leadPayloadSchema = z.discriminatedUnion('kind', [
  advisorLeadSchema,
  formationLeadSchema,
])

export type LeadPayloadValid = z.infer<typeof leadPayloadSchema>

/* ------------------------------------------------------------------ */
/*  NPS / satisfaction (POST /api/nps → n8n W10 /oya-nps)             */
/* ------------------------------------------------------------------ */

/**
 * Retour de satisfaction collecté sur la page résultats.
 * - `token`   : identifie la session → rattachement RGPD du retour au compte.
 * - `score`   : satisfaction globale de l'expérience OYA, 0..10.
 * - `comment` : verbatim optionnel (donnée perso → purgeable W5/W6).
 * CE19.1 (règle métier paramétrée).
 */
export const npsPayloadSchema = z.object({
  token: z.string().uuid(),
  score: z.number().int().min(0).max(10),
  comment: z.string().trim().max(2000).optional(),
})

export type NpsPayloadValid = z.infer<typeof npsPayloadSchema>

/* ------------------------------------------------------------------ */
/*  Dashboard admin Boris (GET /api/admin/metrics) — V4               */
/* ------------------------------------------------------------------ */

/**
 * KPI agrégés pour le dashboard admin (V4.5 — KISS, 7 max).
 *
 * Source : agrégation **Airtable directe côté serveur Nuxt** (décision 04/06 :
 * pas de workflow n8n W11 — précédent `formations.get.ts`, la clé API ne fuit
 * jamais au navigateur).
 *
 * ⚠️ Sémantique des proxys (décision 04/06, zéro invention) :
 * - `sessionsStarted` = count `Users` créés. C'est un PROXY des « sessions
 *   démarrées » (pas d'analytics dans le POC) : il compte les questionnaires
 *   SOUMIS, pas les visites. Étiqueté comme tel dans l'UI.
 * - Le KPI « question qui fait abandonner » du plan §9 est RETIRÉ (aucune
 *   donnée par question n'existe) — `AbandonHeatmap` non construit.
 * - `diagnosticsCompleted` = `Responses.statut ∈ {scored, emailed, purged}`
 *   (un diagnostic purgé RGPD a bien été complété ; seul `pending` est exclu).
 *
 * Les taux sont `null` quand le dénominateur est 0 (jamais de NaN).
 */
export const adminKpisSchema = z.object({
  /** VOLUME de Responses non-pending (scored | emailed | purged) — re-tests inclus. */
  diagnosticsCompleted: z.number().int().min(0),
  /** Proxy : Users créés (questionnaires soumis). */
  sessionsStarted: z.number().int().min(0),
  /**
   * Profils DISTINCTS ayant complété / sessionsStarted — null si dénominateur 0.
   * ⚠️ Pas diagnosticsCompleted/sessionsStarted : un même profil peut soumettre
   * plusieurs fois (constaté en réel : 14 responses / 3 users → >100 %).
   */
  completionRate: z.number().min(0).max(1).nullable(),
  /** Users avec statut_consent=confirmed. */
  optInConfirmed: z.number().int().min(0),
  /** optInConfirmed / sessionsStarted — null si dénominateur 0. */
  optInRate: z.number().min(0).max(1).nullable(),
  /** Moyenne NPS.score sur les 30 derniers jours — null si aucun retour. */
  npsAverage30d: z.number().min(0).max(10).nullable(),
  /** Nombre de retours NPS sur les 30 derniers jours. */
  npsCount30d: z.number().int().min(0),
  /** Erreurs non résolues (table Errors, resolu≠true) — CE31.4 : signal dysfonctionnement. */
  errorsOpen: z.number().int().min(0),
})

/** Top métiers matchés — fréquence d'apparition dans `Responses.top_3`. */
export const adminTopJobSchema = z.object({
  title: z.string().min(1),
  count: z.number().int().min(0),
})

/** Étape du funnel (libellé + valeur absolue, ordre = ordre du tableau). */
export const adminFunnelStepSchema = z.object({
  label: z.string().min(1),
  value: z.number().int().min(0),
})

/**
 * Lead pour la table admin (15 derniers) — anonymisé sauf email + date
 * (plan §9 V4.4). `email` peut être vide : certains CTA sont de simples
 * clics d'intention. Énums alignées sur le schéma Airtable live (04/06) :
 * `kind` a 4 options (early-email inclus — absent du handoff).
 */
export const adminLeadSchema = z.object({
  kind: z.enum(['advisor', 'formations', 'early-email', 'questionnaire']),
  email: z.string(),
  statut: z.enum(['nouveau', 'traité', 'ignoré']).nullable(),
  createdAt: z.string(),
})

export const adminMetricsSchema = z.object({
  generatedAt: z.string(),
  /** Traçabilité : données réelles ou mock de dev. */
  source: z.enum(['airtable', 'mock']),
  kpis: adminKpisSchema,
  topJobs: z.array(adminTopJobSchema).max(3),
  funnel: z.array(adminFunnelStepSchema),
  leads: z.array(adminLeadSchema).max(15),
  leadsTotal: z.number().int().min(0),
})

export type AdminMetrics = z.infer<typeof adminMetricsSchema>
export type AdminLead = z.infer<typeof adminLeadSchema>

/* ------------------------------------------------------------------ */
/*  Tracking front anonyme (POST /api/track → table Errors)  CE27.3    */
/* ------------------------------------------------------------------ */

/**
 * Événement de supervision front, STRICTEMENT anonyme (aucune PII).
 * Émis par le plugin client `plugins/track.client.ts` sur une erreur Vue,
 * un `window.onerror` / `unhandledrejection`, ou un jalon de parcours
 * volontaire. Le serveur tronque encore par sécurité avant écriture Airtable.
 *
 * - `kind`    : 'error' (incident) | 'event' (jalon, ex: 'submit_ok')
 * - `name`    : libellé court non sensible (ex: 'vue_error', 'submit_ok')
 * - `message` : message d'erreur tronqué — JAMAIS d'email ni de réponse user
 * - `path`    : route au moment de l'incident (sans query string)
 */
export const trackEventSchema = z.object({
  kind: z.enum(['error', 'event']),
  name: z.string().min(1).max(80),
  message: z.string().max(500).optional(),
  path: z.string().max(200).optional(),
})

export type TrackEvent = z.infer<typeof trackEventSchema>
