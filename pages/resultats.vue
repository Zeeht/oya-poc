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
import ResultsNarration from '~/components/results/ResultsNarration.vue'
import MetiersGrid from '~/components/results/MetiersGrid.vue'
import AdvisorBand from '~/components/results/AdvisorBand.vue'
import EmailCapture from '~/components/results/EmailCapture.vue'
import Methodology from '~/components/results/Methodology.vue'
import NextSteps from '~/components/results/NextSteps.vue'
import NpsWidget from '~/components/results/NpsWidget.vue'
import ResultsFooter from '~/components/results/ResultsFooter.vue'
import { useResults } from '~/composables/useResults'
import { useAnswers } from '~/composables/useAnswers'
import { mockResultsPayload } from '~/services/mockResults'
import { downloadResultsPdf } from '~/services/resultsPdf'
import type { ResultsPayload } from '~/types'

const route = useRoute()
const { fetchResults, status, data } = useResults()

// V0.1 — Les résultats sont personnels (liés à un token) : on interdit leur
// indexation par les moteurs. CE20.x (hygiène d'exposition des données).
useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const payload = ref<ResultsPayload>(mockResultsPayload)
// Token de session (présent quand on arrive via le lien email) → permet
// l'envoi des résultats par email à la demande (section EmailCapture).
const token = computed(() => (route.query.token as string | undefined) ?? '')

const onDownloadPdf = () => {
  void downloadResultsPdf(payload.value)
}

onMounted(async () => {
  const token = (route.query.token as string | undefined) ?? ''
  if (!token) {
    // POC sans token → mode démo, on garde les fixtures.
    return
  }
  await fetchResults(token)
  if (status.value === 'ok' && data.value) {
    payload.value = data.value
    // V0.2 — Diagnostic livré : on purge les réponses du localStorage (RGPD,
    // minimisation). Garde-fou debug `?keep=1` pour Boris/tests (ne purge pas).
    if (route.query.keep !== '1') useAnswers().clearAll()
  }
})
</script>

<template>
  <div class="bg-white min-h-screen" data-oya-page="results">
    <ResultsNav class="oya-no-print" />
    <ResultsHeader :filters="payload.filters" />
    <ResultsNarration :text="payload.narration" />
    <MetiersGrid :metiers="payload.metiers" />
    <AdvisorBand class="oya-no-print" />
    <EmailCapture :token="token" class="oya-no-print" />
    <Methodology class="oya-no-print" />
    <NextSteps class="oya-no-print" @pdf="onDownloadPdf" />
    <NpsWidget :token="token" class="oya-no-print" />
    <ResultsFooter :generated-at="payload.generatedAt" />
  </div>
</template>

<style>
/* Mise en page pour l'impression / export PDF (bouton « Télécharger en PDF »).
   On masque la navigation et les sections d'action, on garde l'analyse + les
   3 métiers + le pied de page. */
@media print {
  .oya-no-print {
    display: none !important;
  }
  [data-oya-page='results'] {
    background: #fff !important;
  }
  /* Éviter de couper une carte métier en deux entre deux pages. */
  [data-oya-page='results'] article {
    break-inside: avoid;
    box-shadow: none !important;
    transform: none !important;
  }
}
</style>
