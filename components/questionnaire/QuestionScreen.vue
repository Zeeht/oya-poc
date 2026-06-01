<script setup lang="ts">
/**
 * Écran de question E3 — header section + numéro, titre, hint optionnel,
 * compteur multi, liste d'OptionCard. Animation slide-in directionnelle.
 * Référence : `oya-prototype/project/questionnaire.jsx` `<QuestionScreen>`.
 */
import { computed } from 'vue'
import type { Question, AnswerValue } from '~/types'
import OptionCard from './OptionCard.vue'

const props = defineProps<{
  question: Question
  value: AnswerValue | undefined
  qNum: number
  total: number
  slideDir: 'forward' | 'back'
}>()

defineEmits<{ (e: 'toggle', optionId: string): void }>()

const isMulti = computed(() => props.question.type === 'multi')

/** Set des ids actuellement sélectionnés (cas multi) ou de la valeur unique (single). */
const selectedSet = computed<Set<string>>(() => {
  if (isMulti.value) {
    return new Set(Array.isArray(props.value) ? props.value : [])
  }
  return new Set(typeof props.value === 'string' && props.value ? [props.value] : [])
})

const selectedCount = computed(() => selectedSet.value.size)

const sectionColors: Record<Question['section'], string> = {
  'Votre situation': 'var(--oya-green)',
  'Votre profil': 'var(--oya-coral)',
  'Votre projet': 'var(--oya-orange)',
  'Vos contraintes': 'var(--oya-green)',
}

const sectionColor = computed(() => sectionColors[props.question.section])

const counterText = computed<string | null>(() => {
  if (!isMulti.value) return null
  const max = props.question.maxSelect
  const min = props.question.minSelect
  const c = selectedCount.value
  const plural = c > 1 ? 's' : ''
  if (max !== undefined) return `${c} / ${max} sélectionné${plural}`
  return `${c} sélectionné${plural}${min ? ` · min. ${min}` : ''}`
})

const animation = computed(
  () =>
    `${props.slideDir === 'back' ? 'oyaSlideInLeft' : 'oyaSlideInRight'} 360ms var(--ease-out)`,
)
</script>

<template>
  <div :key="question.id" :style="{ animation }">
    <div
      class="inline-flex items-center font-sans font-semibold uppercase"
      :style="{
        fontSize: '11px',
        letterSpacing: '0.08em',
        color: sectionColor,
        gap: '8px',
      }"
    >
      <span
        :style="{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: sectionColor,
        }"
      />
      {{ question.section }} · Question {{ qNum }}
    </div>

    <h2
      class="font-display font-medium uppercase text-night"
      style="
        font-size: clamp(24px, 3vw, 32px);
        line-height: 1.18;
        letter-spacing: 0.01em;
        margin: 12px 0 0;
        text-wrap: pretty;
      "
    >
      {{ question.title }}
    </h2>

    <p
      v-if="question.hint"
      class="text-muted"
      style="margin-top: 10px; font-style: italic; font-size: 14px; line-height: 1.5"
    >
      {{ question.hint }}
    </p>

    <div
      v-if="isMulti"
      class="inline-flex items-center font-sans font-semibold uppercase"
      :style="{
        marginTop: '16px',
        gap: '8px',
        padding: '5px 12px',
        borderRadius: 'var(--radius-pill)',
        background:
          selectedCount > 0 ? 'rgba(63,136,107,.10)' : 'var(--oya-bg-soft)',
        color: selectedCount > 0 ? 'var(--oya-green)' : 'var(--oya-text-muted)',
        fontSize: '11px',
        letterSpacing: '0.06em',
        transition: 'all 180ms',
      }"
    >
      {{ counterText }}
    </div>

    <div
      :role="isMulti ? 'group' : 'radiogroup'"
      :aria-label="question.title"
      class="flex flex-col"
      style="margin-top: 24px; gap: 10px"
    >
      <OptionCard
        v-for="o in question.options"
        :key="o.id"
        :option="o"
        :selected="selectedSet.has(o.id)"
        :multi="isMulti"
        @click="$emit('toggle', o.id)"
      />
    </div>
  </div>
</template>
