<script setup lang="ts">
/**
 * Page E4 — Loading / Scoring.
 *
 * Anime un faux progress (10s) et fait défiler 4 étapes textuelles. À la fin,
 * un CTA emmène vers /resultats. Le contenu central est délégué à
 * `<LoadingContent>` pour rester < 200 lignes.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import LoadingContent from '~/components/loading/LoadingContent.vue'
import DidYouKnow from '~/components/loading/DidYouKnow.vue'
import ErrorState from '~/components/loading/ErrorState.vue'

const router = useRouter()

const STEPS = [
  'Analyse de votre profil et de vos compétences…',
  'Matching avec les métiers disponibles dans votre zone…',
  'Évaluation de vos écarts de compétences…',
  'Génération de vos recommandations personnalisées…',
] as const

const pct = ref(0)
const stepIdx = ref(0)
const longWait = ref(false)
const error = ref(false)

let progressTimer: ReturnType<typeof setInterval> | null = null
let stepTimer: ReturnType<typeof setInterval> | null = null
let longWaitTimer: ReturnType<typeof setTimeout> | null = null

const startSimulation = () => {
  pct.value = 0
  stepIdx.value = 0
  longWait.value = false
  error.value = false

  const total = 10_000
  const tickMs = 80
  let elapsed = 0
  progressTimer = setInterval(() => {
    elapsed += tickMs
    const p = Math.min(100, Math.round((elapsed / total) * 100))
    pct.value = p
    if (p >= 100 && progressTimer) clearInterval(progressTimer)
  }, tickMs)

  stepTimer = setInterval(() => {
    stepIdx.value = Math.min(stepIdx.value + 1, STEPS.length)
  }, 2500)

  longWaitTimer = setTimeout(() => {
    if (pct.value < 100) longWait.value = true
  }, 20_000)
}

const stop = () => {
  if (progressTimer) clearInterval(progressTimer)
  if (stepTimer) clearInterval(stepTimer)
  if (longWaitTimer) clearTimeout(longWaitTimer)
  progressTimer = null
  stepTimer = null
  longWaitTimer = null
}

onMounted(() => startSimulation())
onBeforeUnmount(() => stop())

const onContinue = () => router.push('/resultats')
const onRetry = () => startSimulation()
</script>

<template>
  <div
    class="min-h-screen flex flex-col"
    style="background: var(--oya-bg-cream)"
    data-oya-page="loading"
  >
    <header
      class="bg-white border-b border-line flex justify-center"
      style="padding: 14px 24px"
    >
      <img src="/assets/logo.png" alt="OYA" class="block" style="height: 32px" />
    </header>

    <main
      class="flex-1 flex flex-col items-center text-center max-w-[720px] mx-auto w-full"
      style="padding: 48px 24px 56px"
    >
      <LoadingContent
        v-if="!error"
        :pct="pct"
        :step-idx="stepIdx"
        :long-wait="longWait"
        :steps="STEPS"
        :done="pct >= 100"
        @continue="onContinue"
      />

      <ErrorState v-if="error" @retry="onRetry" />

      <div v-if="!error" style="margin-top: 44px; width: 100%; max-width: 560px">
        <DidYouKnow />
      </div>
    </main>
  </div>
</template>
