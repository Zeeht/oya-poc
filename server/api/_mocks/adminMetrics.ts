/**
 * Mock du dashboard admin (V4.2) — données réalistes pour le dev front
 * sans Airtable. Activé quand `public.useN8nMocks=true` (même bascule que
 * les autres mocks ; l'agrégation réelle ne passe pas par n8n mais la
 * sémantique « mode mock » reste la même pour tout le POC).
 *
 * Cohérence interne volontaire : funnel décroissant, taux dérivés des
 * compteurs, top jobs = vrais métiers du POC (table Jobs).
 */
import type { AdminMetrics } from '~/services/schemas'

export const mockAdminMetrics = (): AdminMetrics => ({
  generatedAt: new Date().toISOString(),
  source: 'mock',
  kpis: {
    diagnosticsCompleted: 42,
    sessionsStarted: 67,
    completionRate: 42 / 67,
    optInConfirmed: 48,
    optInRate: 48 / 67,
    npsAverage30d: 8.2,
    npsCount30d: 19,
    errorsOpen: 1,
  },
  topJobs: [
    { title: 'Maraîcher·ère bio', count: 17 },
    { title: 'Conseiller·ère en transition alimentaire', count: 12 },
    { title: 'Responsable de cuisine durable', count: 9 },
  ],
  funnel: [
    { label: 'Questionnaires soumis', value: 67 },
    { label: 'Opt-in confirmés', value: 48 },
    { label: 'Diagnostics complétés', value: 42 },
    { label: 'Leads capturés', value: 23 },
  ],
  leads: [
    {
      kind: 'advisor',
      email: 'camille.d@example.org',
      statut: 'nouveau',
      createdAt: '2026-06-04T09:12:00.000Z',
    },
    {
      kind: 'formations',
      email: 'yanis.b@example.org',
      statut: 'nouveau',
      createdAt: '2026-06-03T17:45:00.000Z',
    },
    {
      kind: 'early-email',
      email: 'lou.m@example.org',
      statut: 'traité',
      createdAt: '2026-06-03T11:08:00.000Z',
    },
    {
      kind: 'questionnaire',
      email: 'sacha.p@example.org',
      statut: 'traité',
      createdAt: '2026-06-02T15:30:00.000Z',
    },
    {
      kind: 'formations',
      email: '',
      statut: 'ignoré',
      createdAt: '2026-06-01T10:02:00.000Z',
    },
  ],
  leadsTotal: 23,
})
