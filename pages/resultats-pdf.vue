<script setup lang="ts">
/**
 * Vue d'impression / export PDF — page légère et statique (aucune animation,
 * aucun composant lourd) ouverte dans un nouvel onglet par le bouton
 * « Télécharger en PDF ». Elle charge les résultats puis déclenche l'impression
 * du navigateur (Enregistrer en PDF). L'app principale n'est jamais bloquée.
 */
import { ref, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useResults } from '~/composables/useResults'
import { mockResultsPayload } from '~/services/mockResults'
import type { ResultsPayload } from '~/types'

const route = useRoute()
const { fetchResults, status, data } = useResults()
const payload = ref<ResultsPayload>(mockResultsPayload)

const doPrint = () => {
  if (typeof window !== 'undefined') window.print()
}
const doClose = () => {
  if (typeof window !== 'undefined') window.close()
}

const dateStr = () => {
  try {
    return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(
      new Date(payload.value.generatedAt),
    )
  } catch {
    return ''
  }
}

onMounted(async () => {
  const token = (route.query.token as string | undefined) ?? ''
  if (token) {
    await fetchResults(token)
    if (status.value === 'ok' && data.value) payload.value = data.value
  }
  await nextTick()
  // Laisse le temps au rendu/polices, puis lance l'impression.
  setTimeout(() => {
    try {
      window.print()
    } catch {
      /* l'utilisateur peut imprimer manuellement (Ctrl+P) */
    }
  }, 400)
})
</script>

<template>
  <div style="background: #fff; color: #2a3a47; font-family: 'Poppins', system-ui, sans-serif; max-width: 720px; margin: 0 auto; padding: 32px 28px;">
    <!-- Barre d'actions (masquée à l'impression) -->
    <div class="oya-screen-only" style="display: flex; justify-content: flex-end; gap: 12px; margin-bottom: 16px;">
      <button type="button" style="border: 1.5px solid #d6cfbe; background: #fff; border-radius: 8px; padding: 8px 14px; cursor: pointer; font-size: 13px;" @click="doPrint">
        Imprimer / Enregistrer en PDF
      </button>
      <button type="button" style="border: none; background: #2a3a47; color: #fff; border-radius: 8px; padding: 8px 14px; cursor: pointer; font-size: 13px;" @click="doClose">
        Fermer
      </button>
    </div>

    <header style="border-bottom: 2px solid #f6a20e; padding-bottom: 14px; margin-bottom: 22px;">
      <div style="font-family: 'Fredoka', sans-serif; font-weight: 600; font-size: 22px; letter-spacing: 0.04em; text-transform: uppercase; color: #2a3a47;">OYA</div>
      <div style="font-size: 13px; color: #595959; margin-top: 4px;">
        Vos résultats — diagnostic d'orientation<span v-if="dateStr()"> · {{ dateStr() }}</span>
      </div>
    </header>

    <!-- Métiers -->
    <section
      v-for="m in payload.metiers"
      :key="m.rank"
      style="break-inside: avoid; border: 1px solid #e7e2d8; border-radius: 10px; padding: 16px 18px; margin-bottom: 14px;"
    >
      <div style="display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-size: 12px; font-weight: 600; color: #595959;">N°{{ m.rank }}</span>
        <span style="font-size: 18px; font-weight: 600; color: #f6a20e;">{{ m.score }} %</span>
      </div>
      <h2 style="font-family: 'Fredoka', sans-serif; font-weight: 600; text-transform: uppercase; font-size: 16px; margin: 4px 0 2px; color: #2a3a47;">
        {{ m.title }}
      </h2>
      <div style="font-size: 12px; color: #595959; margin-bottom: 8px;">{{ m.family }} · {{ m.market.label }}</div>
      <p style="font-size: 13px; line-height: 1.55; margin: 0 0 10px;">{{ m.description }}</p>

      <div v-if="m.gaps.length" style="font-size: 12.5px; margin-bottom: 6px;">
        <strong>À développer :</strong> {{ m.gaps.join(' · ') }}
      </div>
      <div v-if="m.formationsHint" style="font-size: 12.5px;">
        <strong>Formations OYA :</strong> {{ m.formationsHint }}
      </div>
    </section>

    <footer style="margin-top: 18px; font-size: 11px; color: #9a9a9a; border-top: 1px solid #e7e2d8; padding-top: 12px;">
      OYA — Diagnostic d'orientation vers les métiers de la transition alimentaire.
      Ces résultats sont une base de réflexion, pas une prescription.
    </footer>
  </div>
</template>

<style>
@media print {
  .oya-screen-only {
    display: none !important;
  }
  @page {
    margin: 16mm;
  }
}
</style>
