<script setup lang="ts">
/**
 * Page E3 — Questionnaire 13 questions.
 * Glue minimale entre `useAnswers` (persistance) + `useQuestionnaire`
 * (logique pure) + composants présentation (QuestionScreen, footer, overlay).
 * Référence : `oya-prototype/project/questionnaire.jsx`.
 */
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import QNav from '~/components/questionnaire/QNav.vue'
import TopProgress from '~/components/questionnaire/TopProgress.vue'
import QuestionScreen from '~/components/questionnaire/QuestionScreen.vue'
import QuestionnaireFooter from '~/components/questionnaire/QuestionnaireFooter.vue'
import TransitionOverlay from '~/components/questionnaire/TransitionOverlay.vue'
import { useAnswers } from '~/composables/useAnswers'
import { useQuestionnaire } from '~/composables/useQuestionnaire'
import { QUESTIONS } from '~/services/questions'

const router = useRouter()
const { answers, setAnswer } = useAnswers()
const q = useQuestionnaire({ questions: QUESTIONS, answers, setAnswer })

const isFirst = computed(() => q.idx.value === 0)

const onNext = () => {
  const r = q.goNext()
  // Si pas de transition narrative ET marqué terminal (cas dernière Q sans transitionAfter)
  if (!r.transitioning && r.terminal) {
    router.push('/analyse')
  }
  // Si transitioning → l'overlay émet 'done' et appelle onTransitionDone
}

const onPrev = () => {
  const r = q.goPrev()
  if (r.atFirst) router.push('/consentement')
}

const onTransitionDone = () => {
  const r = q.onTransitionDone()
  if (r.terminal) router.push('/analyse')
}

const onQuit = () => {
  if (
    typeof window !== 'undefined' &&
    window.confirm(
      "Vos réponses sont sauvegardées localement.\n\nRetour à l'accueil ?",
    )
  ) {
    router.push('/')
  }
}
</script>

<template>
  <div class="bg-white min-h-screen flex flex-col" data-oya-page="questionnaire">
    <QNav @quit="onQuit" />
    <TopProgress :value="q.progress.value" />

    <div
      class="max-w-[760px] mx-auto w-full flex items-center justify-between font-sans"
      style="padding: 20px 24px 0; font-size: 12px"
    >
      <span
        class="font-semibold uppercase text-night"
        style="letter-spacing: 0.06em"
      >
        Question {{ q.idx.value + 1 }} sur {{ q.total.value }}
      </span>
      <span class="text-muted font-semibold">
        {{ Math.round(q.progress.value * 100) }} %
      </span>
    </div>

    <main
      class="max-w-[680px] mx-auto w-full"
      style="padding: 32px 24px 24px; flex: 1"
    >
      <QuestionScreen
        :question="q.currentQuestion.value"
        :value="q.currentValue.value"
        :q-num="q.idx.value + 1"
        :total="q.total.value"
        :slide-dir="q.slideDir.value"
        @toggle="(id) => q.toggleOption(id)"
      />
    </main>

    <QuestionnaireFooter
      :is-answered="q.isAnswered.value"
      :is-last="q.isLast.value"
      :is-first="isFirst"
      @prev="onPrev"
      @next="onNext"
    />

    <TransitionOverlay
      v-if="q.transition.value"
      :message="q.transition.value.message"
      @done="onTransitionDone"
    />
  </div>
</template>
