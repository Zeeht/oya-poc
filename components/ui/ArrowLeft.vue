<script setup lang="ts">
/** `<ArrowLeft>` — pendant gauche de `<ArrowRight>`. */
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
      d="M 12 5 C 9 5, 5 5, 2 5 M 5 2 Q 3 4, 2 5 Q 3 6, 5 8"
      :stroke="color"
      stroke-width="1.6"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>
