<script setup lang="ts">
/**
 * Page E4 — Loading / Scoring + SUBMIT RÉEL.
 *
 * Déclenche la soumission vers W1 (via /api/submit) pendant qu'une animation
 * ADAPTATIVE tourne : la fleur (SproutCircle) pousse vers un plafond pendant
 * l'attente, puis ACHÈVE sa floraison (→100%) dès que le submit répond, marque
 * une courte pause sur la fleur éclose, et seulement là on redirige :
 *   - mode mock (`useN8nMocks`) → /resultats (démo des fixtures, pour Boris)
 *   - mode réel               → /verifiez-email (le vrai parcours est email-gated)
 * Avantage : la fleur va toujours jusqu'au bout, quelle que soit la latence réelle
 * (submit rapide ~2-3s comme lent). En cas d'échec → ErrorState avec retry.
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

// --- Réglages purement esthétiques (animation) ----------------------------
const CEILING = 90 //          % atteint pendant l'attente (jamais 100 avant le submit)
const APPROACH_MS = 5200 //    durée pour s'approcher du plafond (ease-out, décélère)
const BLOOM_MS = 750 //        floraison CEILING→100 quand le submit est OK
const HOLD_MS = 750 //         pause sur la fleur éclose avant de naviguer
const MIN_VISIBLE_MS = 2200 // anti-flash si le submit est ultra-rapide
const LONG_WAIT_MS = 9000 //   message "encore un instant" si le submit traîne
const STEP_MS = 2200

const pct = ref(0)
const stepIdx = ref(0)
const longWait = ref(false)
const error = ref(false)
const errorMessage = ref('')

let rafId: ReturnType<typeof requestAnimationFrame> | null = null
let stepTimer: ReturnType<typeof setInterval> | null = null
let longWaitTimer: ReturnType<typeof setTimeout> | null = null
let holdTimer: ReturnType<typeof setTimeout> | null = null

let startTs = 0
let bloomStartTs = 0 // 0 = phase "approche" ; >0 = phase "floraison" en cours
let bloomFromPct = 0
let navigated = false

const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3)

/** Navigue une seule fois, après floraison complète + pause. */
const proceed = () => {
  if (navigated) return
  navigated = true
  stop()
  clear() // purge email + sessionId du localStorage après succès
  router.push(config.public.useN8nMocks ? '/resultats' : '/verifiez-email')
}

/** Appelé quand la fleur atteint 100% : pause puis navigation (avec anti-flash). */
const finishBloom = () => {
  pct.value = 100
  if (holdTimer || navigated) return
  const elapsed = performance.now() - startTs
  const delay = Math.max(HOLD_MS, MIN_VISIBLE_MS - elapsed)
  holdTimer = setTimeout(proceed, delay)
}

const tick = (now: number) => {
  if (bloomStartTs === 0) {
    // Phase approche : monte vers CEILING en décélérant, puis tient le plafond.
    const t = Math.min(1, (now - startTs) / APPROACH_MS)
    pct.value = Math.round(CEILING * easeOut(t))
    rafId = requestAnimationFrame(tick)
  } else {
    // Phase floraison : bloomFromPct → 100, la fleur achève sa pousse.
    const t = Math.min(1, (now - bloomStartTs) / BLOOM_MS)
    pct.value = Math.round(bloomFromPct + (100 - bloomFromPct) * easeOut(t))
    if (t >= 1) {
      finishBloom()
      return
    }
    rafId = requestAnimationFrame(tick)
  }
}

/** Le submit a réussi → déclenche la floraison finale depuis le pct courant. */
const triggerBloom = () => {
  if (bloomStartTs !== 0 || navigated) return
  bloomFromPct = pct.value
  bloomStartTs = performance.now()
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
    triggerBloom()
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

  // reset
  pct.value = 0
  stepIdx.value = 0
  longWait.value = false
  error.value = false
  errorMessage.value = ''
  bloomStartTs = 0
  bloomFromPct = 0
  navigated = false
  startTs = performance.now()

  rafId = requestAnimationFrame(tick)
  stepTimer = setInterval(() => {
    stepIdx.value = Math.min(stepIdx.value + 1, STEPS.length)
  }, STEP_MS)
  longWaitTimer = setTimeout(() => {
    if (!navigated && !error.value && bloomStartTs === 0) longWait.value = true
  }, LONG_WAIT_MS)

  void runSubmit()
}

const stop = () => {
  if (rafId) cancelAnimationFrame(rafId)
  if (stepTimer) clearInterval(stepTimer)
  if (longWaitTimer) clearTimeout(longWaitTimer)
  if (holdTimer) clearTimeout(holdTimer)
  rafId = null
  stepTimer = null
  longWaitTimer = null
  holdTimer = null
}

onMounted(() => start())
onBeforeUnmount(() => stop())

const onContinue = () => proceed()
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
