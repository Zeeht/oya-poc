<script setup lang="ts">
/**
 * Page E5 — Résultats. Composition des 7 sections (header dark, grid, advisor,
 * email capture, methodology, next steps, footer).
 *
 * En prod : appelle `/api/results?token=...` via `useResults()`.
 * En POC mock-only : si pas de token dans l'URL, on affiche directement les
 * fixtures pour permettre la démo en local.
 */
import { computed, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import ResultsNav from '~/components/results/ResultsNav.vue'
import ResultsHeader from '~/components/results/ResultsHeader.vue'
import MetiersGrid from '~/components/results/MetiersGrid.vue'
import AdvisorBand from '~/components/results/AdvisorBand.vue'
import EmailCapture from '~/components/results/EmailCapture.vue'
import Methodology from '~/components/results/Methodology.vue'
import NextSteps from '~/components/results/NextSteps.vue'
import ResultsFooter from '~/components/results/ResultsFooter.vue'
import { useResults } from '~/composables/useResults'
import { mockResultsPayload } from '~/services/mockResults'
import type { ResultsPayload } from '~/types'

const route = useRoute()
const { fetchResults, status, data } = useResults()

const payload = ref<ResultsPayload>(mockResultsPayload)
// Token de session (présent quand on arrive via le lien email) → permet
// l'envoi des résultats par email à la demande (section EmailCapture).
const token = computed(() => (route.query.token as string | undefined) ?? '')

onMounted(async () => {
  const token = (route.query.token as string | undefined) ?? ''
  if (!token) {
    // POC sans token → mode démo, on garde les fixtures.
    return
  }
  await fetchResults(token)
  if (status.value === 'ok' && data.value) {
    payload.value = data.value
  }
})
</script>

<template>
  <div class="bg-white min-h-screen" data-oya-page="results">
    <ResultsNav />
    <ResultsHeader :filters="payload.filters" />
    <MetiersGrid :metiers="payload.metiers" />
    <AdvisorBand />
    <EmailCapture :token="token" />
    <Methodology />
    <NextSteps />
    <ResultsFooter :generated-at="payload.generatedAt" />
  </div>
</template>
