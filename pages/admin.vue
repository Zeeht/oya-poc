<script setup lang="ts">
/**
 * /admin?key=xxx — dashboard admin Boris (V4.1, layout sidebar V4 polish).
 *
 * Auth KISS (POC, plan §9) : la clé passe en query, le serveur la valide
 * (header `x-admin-key` vs `runtimeConfig.adminKey`, fail-closed). Clé
 * absente ou invalide → écran « accès refusé » + mailto.
 *
 * Layout : sidebar night (navigation par ancres, live, imprimer) + contenu.
 * KPI : 5 cartes compteurs + 2 jauges (taux) + funnel + top métiers + leads.
 * Les proxys sont étiquetés (« sessions » = questionnaires soumis).
 * Auto-refresh 60 s via `useAdminMetrics` (stale-friendly). Impression :
 * sidebar masquée, panels à plat (état hebdo papier pour Boris).
 */
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAdminMetrics } from '~/composables/useAdminMetrics'
import { formatFr } from '~/utils/frenchFormat'

definePageMeta({ layout: false })
useHead({
  title: 'OYA — Dashboard admin',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

const route = useRoute()
const adminKey = typeof route.query.key === 'string' ? route.query.key : ''

const { status, data, errorMessage, start, stop } = useAdminMetrics(adminKey)

onMounted(() => void start())
onUnmounted(stop)

const printPage = (): void => {
  if (typeof window !== 'undefined') window.print()
}

const generatedAtLabel = computed(() => {
  if (!data.value) return ''
  const t = Date.parse(data.value.generatedAt)
  if (!Number.isFinite(t)) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Paris',
  }).format(new Date(t))
})

/** Cartes compteurs (les 2 taux sont rendus en jauges `RateCard`). */
const countCards = computed(() => {
  const k = data.value?.kpis
  if (!k) return []
  return [
    {
      label: 'Diagnostics complétés',
      value: formatFr(k.diagnosticsCompleted),
      sublabel: 'Volume de diagnostics — re-tests inclus',
      accent: 'var(--oya-orange)',
    },
    {
      label: 'Questionnaires soumis',
      value: formatFr(k.sessionsStarted),
      sublabel: 'Proxy « sessions » : comptes créés, pas visites',
      accent: 'var(--oya-night)',
    },
    {
      label: 'Opt-in confirmés',
      value: formatFr(k.optInConfirmed),
      sublabel: 'Users avec consentement confirmé',
      accent: 'var(--oya-night)',
    },
    {
      label: 'NPS moyen (30 j)',
      value: k.npsAverage30d === null ? '—' : formatFr(k.npsAverage30d, 1),
      sublabel:
        k.npsCount30d > 0
          ? `${formatFr(k.npsCount30d)} retours sur 30 jours`
          : 'Aucun retour sur 30 jours',
      accent: 'var(--oya-coral)',
    },
    {
      label: 'Erreurs ouvertes',
      value: formatFr(k.errorsOpen),
      sublabel:
        k.errorsOpen === 0
          ? 'Aucune erreur back non résolue — tout va bien'
          : 'À traiter dans Airtable (table Errors)',
      accent: k.errorsOpen === 0 ? 'var(--oya-green)' : 'var(--oya-coral)',
    },
  ]
})
</script>

<template>
  <main class="admin">
    <!-- Accès refusé : clé absente ou invalide -->
    <section v-if="status === 'unauthorized'" class="admin-denied">
      <Eyebrow color="var(--oya-coral)">Accès refusé</Eyebrow>
      <h1 class="admin-denied-title">Cette page est réservée</h1>
      <p>
        Le lien doit contenir une clé d’accès valide (<code>/admin?key=…</code>).
        Si tu es Boris et que ta clé ne fonctionne plus, contacte
        <a href="mailto:ch.hathat@gmail.com?subject=OYA%20—%20clé%20admin">Chahra</a>.
      </p>
      <NuxtLink to="/" class="admin-denied-home">← Retour au site</NuxtLink>
    </section>

    <!-- Premier chargement -->
    <section v-else-if="status === 'loading' && !data" class="admin-loading" aria-busy="true">
      <SproutLoader />
      <p>Chargement des indicateurs…</p>
    </section>

    <!-- Erreur sans données (premier fetch raté) -->
    <section v-else-if="status === 'error' && !data" class="admin-denied">
      <Eyebrow color="var(--oya-coral)">Erreur</Eyebrow>
      <h1 class="admin-denied-title">Indicateurs indisponibles</h1>
      <p>{{ errorMessage ?? 'Réessaie dans quelques instants.' }}</p>
    </section>

    <!-- Dashboard -->
    <div v-else-if="data" class="admin-shell">
      <AdminSidebar
        class="admin-sidebar"
        :updated-at="generatedAtLabel"
        :is-mock="data.source === 'mock'"
        @print="printPage"
      />

      <div class="admin-main">
        <header class="admin-header">
          <div>
            <Eyebrow>Dashboard OYA</Eyebrow>
            <h1 class="admin-title">Tableau de bord</h1>
          </div>
          <p class="admin-meta">Rafraîchissement auto toutes les 60 s</p>
        </header>

        <p v-if="status === 'error'" class="admin-stale" role="alert">
          Le dernier rafraîchissement a échoué ({{ errorMessage }}) — chiffres affichés :
          {{ generatedAtLabel }}.
        </p>

        <section id="apercu" class="admin-section" aria-label="Indicateurs clés">
          <h2 class="admin-section-title">Vue d’ensemble</h2>
          <div class="admin-cards">
            <MetricCard
              v-for="card in countCards"
              :key="card.label"
              :label="card.label"
              :value="card.value"
              :sublabel="card.sublabel"
              :accent="card.accent"
            />
            <RateCard
              label="Taux de complétion"
              :rate="data.kpis.completionRate"
              sublabel="Profils ayant complété / questionnaires soumis"
              color="var(--oya-green)"
            />
            <RateCard
              label="Taux d’opt-in"
              :rate="data.kpis.optInRate"
              sublabel="Opt-in confirmés / questionnaires soumis"
              color="var(--oya-orange)"
            />
          </div>
        </section>

        <div class="admin-panels">
          <section id="funnel" class="admin-panel" aria-label="Funnel de conversion">
            <h2 class="admin-section-title">Funnel</h2>
            <FunnelChart :steps="data.funnel" />
          </section>
          <section id="metiers" class="admin-panel" aria-label="Métiers les plus matchés">
            <h2 class="admin-section-title">Top métiers matchés</h2>
            <TopJobs :jobs="data.topJobs" />
          </section>
        </div>

        <section id="leads" class="admin-panel" aria-label="Derniers leads">
          <h2 class="admin-section-title">Derniers leads</h2>
          <LeadsTable :leads="data.leads" :total="data.leadsTotal" />
        </section>

        <footer class="admin-footer">
          <p>
            Un chiffre étonnant ? Le détail vit dans Airtable. Un problème ?
            <a href="mailto:ch.hathat@gmail.com?subject=OYA%20—%20support%20admin">Écrire à Chahra</a>.
          </p>
        </footer>
      </div>
    </div>
  </main>
</template>

<style scoped>
.admin {
  background: var(--oya-bg-cream);
  min-height: 100vh;
  scroll-behavior: smooth;
}

/* ---- Shell : sidebar + contenu ---- */
.admin-shell {
  display: grid;
  grid-template-columns: 236px 1fr;
  min-height: 100vh;
}
.admin-sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
}
.admin-main {
  padding: var(--sp-6) var(--sp-6) var(--sp-7);
  max-width: 1080px;
  width: 100%;
  margin: 0 auto;
  min-width: 0;
}
@media (max-width: 900px) {
  .admin-shell {
    grid-template-columns: 1fr;
  }
  .admin-sidebar {
    position: static;
    height: auto;
  }
  .admin-main {
    padding: var(--sp-5) var(--sp-4) var(--sp-7);
  }
}

.admin-header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--sp-3);
  margin-bottom: var(--sp-5);
}
.admin-title {
  font-size: var(--fs-h2);
}
.admin-meta {
  font-size: var(--fs-micro);
  color: var(--oya-text-muted);
  margin: 0;
}
.admin-stale {
  padding: var(--sp-3) var(--sp-4);
  margin-bottom: var(--sp-4);
  border: 1.5px solid var(--oya-coral);
  border-radius: var(--radius-md);
  background: var(--oya-bg-soft);
  font-size: var(--fs-small);
}

/* ---- Sections ---- */
.admin-section {
  margin-bottom: var(--sp-6);
  scroll-margin-top: var(--sp-5);
}
.admin-section-title {
  font-family: var(--font-sans);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-size: var(--fs-h3);
  margin: 0 0 var(--sp-4);
}
.admin-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--sp-4);
}
.admin-panels {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: var(--sp-4);
  margin-bottom: var(--sp-4);
}
@media (max-width: 760px) {
  .admin-panels {
    grid-template-columns: 1fr;
  }
}
.admin-panel {
  padding: var(--sp-5);
  margin-bottom: var(--sp-4);
  scroll-margin-top: var(--sp-5);
  background: var(--oya-white);
  border: 1px solid var(--oya-line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  min-width: 0;
}
.admin-footer {
  font-size: var(--fs-micro);
  color: var(--oya-text-muted);
}

/* ---- États pleine page ---- */
.admin-loading,
.admin-denied {
  max-width: 480px;
  margin: 0 auto;
  padding-top: 12vh;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-3);
}
.admin-denied-title {
  font-size: var(--fs-h2);
}
.admin-denied-home {
  font-size: var(--fs-small);
}

/* ---- Impression : état hebdo papier ---- */
@media print {
  .admin {
    background: #fff;
  }
  .admin-sidebar,
  .admin-stale,
  .admin-footer {
    display: none !important;
  }
  .admin-shell {
    grid-template-columns: 1fr;
  }
  .admin-main {
    padding: 0;
    max-width: none;
  }
  .admin-panels {
    grid-template-columns: 1fr;
  }
  .admin-panel,
  .admin-section {
    break-inside: avoid;
  }
}
</style>
