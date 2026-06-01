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

/** Une réponse peut être un id (single), un tableau d'ids (multi) ou un nombre (scale) */
const answerValueSchema = z.union([z.string().min(1), z.array(z.string().min(1)).min(1), z.number()])

export const submitPayloadSchema = z.object({
  idSession: z.string().uuid(),
  email: z.string().email().max(254),
  // Map<questionId, AnswerValue>. Les clés sont des nombres sérialisés.
  reponses: z.record(z.string().regex(/^\d+$/), answerValueSchema).refine(
    (r) => Object.keys(r).length > 0,
    { message: 'Au moins une réponse est requise' },
  ),
})

export type SubmitPayloadValid = z.infer<typeof submitPayloadSchema>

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
  description: z.string().min(1),
  strengths: z.array(z.string()).min(0),
  gaps: z.array(z.string()).min(0),
  formationsHint: z.string().min(1),
})

export const resultsPayloadSchema = z.object({
  generatedAt: z.string().datetime({ offset: true }).or(z.string()),
  filters: z.array(z.string()),
  metiers: z.tuple([metierResultSchema, metierResultSchema, metierResultSchema]),
  narration: z.string().optional(),
})

export type ResultsPayloadValid = z.infer<typeof resultsPayloadSchema>

/* ------------------------------------------------------------------ */
/*  Purge (POST /api/purge → n8n WF5)                                  */
/* ------------------------------------------------------------------ */

export const purgePayloadSchema = z.object({
  token: z.string().uuid(),
})

export type PurgePayloadValid = z.infer<typeof purgePayloadSchema>

/* ------------------------------------------------------------------ */
/*  Réponses serveur génériques                                        */
/* ------------------------------------------------------------------ */

export const submitResponseSchema = z.object({
  status: z.literal('ok'),
  token: z.string().uuid(),
})

export const purgeResponseSchema = z.object({
  status: z.literal('deleted'),
})

export const errorResponseSchema = z.object({
  status: z.literal('error'),
  message: z.string(),
})

/* ------------------------------------------------------------------ */
/*  Email côté formulaire (E5 capture)                                 */
/* ------------------------------------------------------------------ */

export const emailSchema = z.string().trim().email().max(254)
