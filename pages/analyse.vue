<script setup lang="ts">
/**
 * Page E4 — Loading / Scoring + SUBMIT RÉEL.
 *
 * Déclenche la soumission vers W1 (via /api/submit) pendant qu'une animation
 * de progression tourne. Quand le submit aboutit ET que l'animation a tourné
 * un minimum, on redirige :
 *   - mode mock (`useN8nMocks`) → /resultats (démo des fixtures, pour Boris)
 *   - mode réel               → /verifiez-email (le vrai parcours est email-gated)
 * En cas d'échec → ErrorState avec retry. Contenu central délégué à
 * `<LoadingContent>` pour rester < 200 lignes.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import LoadingContent from '~/components/loading/LoadingContent.vue'
import DidYouKnow from '~/components/loading/DidYouKnow.vue'
import ErrorState from '~/components/loading/ErrorState.vue'
import { useAnswers } from '~/composables/useAnswers'
import { useSubmission } from '~/composables/useSubmission'
import { submitQuestionnaire } from '~/services/n8n'
import { buildSubmitPayload } from '~/utils/buildSubmitPayload'
import { QUESTIONS } from '~/services/questions'

const router = useRouter()
const config = useRuntimeConfig()
const { answers } = useAnswers()
const { sessionId, email, clear } = useSubmission()

const STEPS = [
  'Analyse de votre profil et de vos compétences…',
  'Matching avec les métiers disponibles dans votre zone…',
  'Évaluation de vos écarts de compétences…',
  'Génération de vos recommandations personnalisées…',
] as const

const MIN_ANIMATION_MS = 4_000

const pct = ref(0)
const stepIdx = ref(0)
const longWait = ref(false)
const error = ref(false)
const errorMessage = ref('')

let progressTimer: ReturnType<typeof setInterval> | null = null
let stepTimer: ReturnType<typeof setInterval> | null = null
let longWaitTimer: ReturnType<typeof setTimeout> | null = null

let submitDoneOk = false
let animationDone = false
let navigated = false

/** Redirige une seule fois, quand submit OK ET animation minimale écoulée. */
const maybeProceed = () => {
  if (navigated || !submitDoneOk || !animationDone) return
  navigated = true
  stop()
  clear() // purge email + sessionId du localStorage après succès
  const target = config.public.useN8nMocks ? '/resultats' : '/verifiez-email'
  router.push(target)
}

const startSimulation = () => {
  pct.value = 0
  stepIdx.value = 0
  longWait.value = false
  error.value = false
  errorMessage.value = ''
  animationDone = false

  const total = 10_000
  const tickMs = 80
  let elapsed = 0
  progressTimer = setInterval(() => {
    elapsed += tickMs
    const p = Math.min(100, Math.round((elapsed / total) * 100))
    pct.value = p
    if (p >= 100 && progressTimer) {
      clearInterval(progressTimer)
      progressTimer = null
    }
  }, tickMs)

  stepTimer = setInterval(() => {
    stepIdx.value = Math.min(stepIdx.value + 1, STEPS.length)
  }, 2500)

  // L'animation est "terminée" au bout du temps minimum (UX), pas besoin d'aller à 100%.
  setTimeout(() => {
    animationDone = true
    maybeProceed()
  }, MIN_ANIMATION_MS)

  longWaitTimer = setTimeout(() => {
    if (!navigated && !error.value) longWait.value = true
  }, 20_000)
}

const runSubmit = async () => {
  const payload = buildSubmitPayload({
    answers: answers.value,
    questions: QUESTIONS,
    sessionId: sessionId.value,
    email: email.value,
  })

  const res = await submitQuestionnaire(payload)
  if (res.ok) {
    submitDoneOk = true
    maybeProceed()
  } else {
    stop()
    error.value = true
    errorMessage.value = res.message
  }
}

const start = () => {
  // Garde-fous : sans email → retour capture ; sans réponses → retour questionnaire.
  if (!email.value) {
    router.replace('/email')
    return
  }
  if (!answers.value || Object.keys(answers.value).length === 0) {
    router.replace('/questionnaire')
    return
  }
  submitDoneOk = false
  navigated = false
  startSimulation()
  void runSubmit()
}

const stop = () => {
  if (progressTimer) clearInterval(progressTimer)
  if (stepTimer) clearInterval(stepTimer)
  if (longWaitTimer) clearTimeout(longWaitTimer)
  progressTimer = null
  stepTimer = null
  longWaitTimer = null
}

onMounted(() => start())
onBeforeUnmount(() => stop())

const onContinue = () => maybeProceed()
const onRetry = () => start()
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
