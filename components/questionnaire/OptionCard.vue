<script setup lang="ts">
/**
 * Carte d'option (radio ou checkbox visuelle) E3.
 * Sélection : bordure orange + halo, fond pâle, indicateur rempli.
 * Référence : `oya-prototype/project/questionnaire.jsx` `<OptionCard>`.
 */
import { computed } from 'vue'
import type { QuestionOption } from '~/types'

const props = defineProps<{
  option: QuestionOption
  selected: boolean
  multi: boolean
}>()

defineEmits<{ (e: 'click'): void }>()

const containerStyle = computed(() => ({
  position: 'relative' as const,
  width: '100%',
  textAlign: 'left' as const,
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
  minHeight: '64px',
  padding: '14px 18px',
  borderRadius: '10px',
  border: `1.5px solid ${props.selected ? 'var(--oya-orange)' : 'var(--oya-line)'}`,
  background: props.selected ? 'rgba(246,162,14,.06)' : '#fff',
  boxShadow: props.selected
    ? '0 1px 2px rgba(199,124,0,.12), 0 8px 20px -8px rgba(246,162,14,.30)'
    : '0 1px 1px rgba(42,58,71,.04)',
  cursor: 'pointer',
  transition: 'all 180ms var(--ease-out)',
  fontFamily: 'var(--font-sans)',
}))

const iconWrapStyle = computed(() => ({
  flexShrink: 0,
  width: '36px',
  height: '36px',
  borderRadius: '8px',
  display: 'grid',
  placeItems: 'center',
  background: props.selected ? 'var(--oya-orange)' : 'var(--oya-bg-soft)',
  color: props.selected ? '#fff' : 'var(--oya-green)',
  transition: 'all 180ms',
}))

const indicatorStyle = computed(() => ({
  flexShrink: 0,
  width: '22px',
  height: '22px',
  borderRadius: props.multi ? '6px' : '50%',
  border: `1.5px solid ${props.selected ? 'var(--oya-orange)' : 'var(--oya-stroke-pencil)'}`,
  background: props.selected ? 'var(--oya-orange)' : '#fff',
  display: 'grid',
  placeItems: 'center',
  transition: 'all 180ms',
}))
</script>

<template>
  <button
    type="button"
    :role="multi ? 'checkbox' : 'radio'"
    :aria-checked="selected"
    :style="containerStyle"
    @click="$emit('click')"
  >
    <span aria-hidden="true" :style="iconWrapStyle">
      <UiIcon :kind="option.iconKind" :size="20" :stroke-width="1.6" />
    </span>
    <span
      :style="{
        flex: 1,
        fontSize: '14.5px',
        lineHeight: 1.4,
        color: selected ? 'var(--oya-night)' : 'var(--oya-text)',
        fontWeight: selected ? 500 : 400,
      }"
    >
      {{ option.label }}
    </span>
    <span aria-hidden="true" :style="indicatorStyle">
      <svg
        v-if="selected && multi"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        aria-hidden="true"
      >
        <path
          d="M2 6.5 L5 9 L10 3"
          stroke="#fff"
          stroke-width="2"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span
        v-else-if="selected"
        style="width: 8px; height: 8px; background: #fff; border-radius: 50%"
      />
    </span>
  </button>
</template>
