<script setup lang="ts">
/**
 * `<LeadsTable>` — 15 derniers leads, anonymisés sauf email + date (V4.4,
 * plan §9). Le détail complet (nom, téléphone, contexte) reste dans Airtable :
 * cette table est un point d'entrée, pas un CRM.
 */
import type { AdminLead } from '~/services/schemas'

defineProps<{ leads: AdminLead[]; total: number }>()

const KIND_LABELS: Record<AdminLead['kind'], string> = {
  advisor: 'Conseiller',
  formations: 'Formations',
  'early-email': 'Email anticipé',
  questionnaire: 'Questionnaire',
}

const KIND_COLORS: Record<AdminLead['kind'], string> = {
  advisor: 'var(--oya-orange)',
  formations: 'var(--oya-green)',
  'early-email': 'var(--oya-lime)',
  questionnaire: 'var(--oya-coral)',
}

const dateFmt = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Paris',
})

const formatDate = (iso: string): string => {
  const t = Date.parse(iso)
  return Number.isFinite(t) ? dateFmt.format(new Date(t)) : '—'
}
</script>

<template>
  <div class="leads">
    <table class="leads-table">
      <caption class="sr-only">15 derniers leads capturés</caption>
      <thead>
        <tr>
          <th scope="col">Type</th>
          <th scope="col">Email</th>
          <th scope="col">Date</th>
          <th scope="col">Statut</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(lead, i) in leads" :key="`${lead.createdAt}-${i}`">
          <td>
            <span class="leads-kind" :style="{ color: KIND_COLORS[lead.kind] }">
              <span class="leads-dot" />
              {{ KIND_LABELS[lead.kind] }}
            </span>
          </td>
          <td class="leads-email">{{ lead.email || '—' }}</td>
          <td class="leads-date">{{ formatDate(lead.createdAt) }}</td>
          <td>
            <span class="leads-statut" :data-statut="lead.statut ?? 'inconnu'">
              {{ lead.statut ?? '—' }}
            </span>
          </td>
        </tr>
        <tr v-if="leads.length === 0">
          <td colspan="4" class="leads-empty">Aucun lead capturé pour l’instant.</td>
        </tr>
      </tbody>
    </table>
    <p v-if="total > leads.length" class="leads-more">
      {{ total }} leads au total — le suivi complet est dans Airtable (table Leads).
    </p>
  </div>
</template>

<style scoped>
.leads-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--fs-small);
}
.leads-table th {
  text-align: left;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: var(--ls-eyebrow);
  font-size: var(--fs-micro);
  color: var(--oya-text-muted);
  padding: var(--sp-2) var(--sp-3);
  border-bottom: 2px solid var(--oya-line-dark);
}
.leads-table td {
  padding: var(--sp-2) var(--sp-3);
  border-bottom: 1px solid var(--oya-line);
  color: var(--oya-text);
}
.leads-kind {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}
.leads-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}
.leads-email {
  font-variant-ligatures: none;
  word-break: break-all;
}
.leads-date {
  white-space: nowrap;
  color: var(--oya-text-muted);
}
.leads-statut {
  display: inline-block;
  padding: 1px 8px;
  border-radius: var(--radius-pill);
  font-size: var(--fs-micro);
  font-weight: 500;
  background: var(--oya-stone);
  color: var(--oya-night);
}
.leads-statut[data-statut='nouveau'] {
  background: var(--oya-orange-disabled);
}
.leads-statut[data-statut='traité'] {
  background: var(--oya-green-pale);
  color: var(--oya-green);
}
.leads-empty {
  text-align: center;
  color: var(--oya-text-muted);
  padding: var(--sp-5) 0;
}
.leads-more {
  margin-top: var(--sp-3);
  font-size: var(--fs-micro);
  color: var(--oya-text-muted);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
