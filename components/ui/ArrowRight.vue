<script setup lang="ts">
/**
 * `<ArrowRight>` — flèche hand-drawn 2 strokes.
 * Référence : `oya-prototype/project/components.jsx` section 9.
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    size?: number
    color?: string
  }>(),
  { size: 14, color: 'currentColor' },
)

const height = computed(() => props.size * 0.72)
</script>

<template>
  <svg :width="size" :height="height" viewBox="0 0 14 10" aria-hidden="true">
    <path
      d="M 2 5 C 5 5, 9 5, 12 5 M 9 2 Q 11 4, 12 5 Q 11 6, 9 8"
      :stroke="color"
      stroke-width="1.6"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>
