<script setup lang="ts">
/**
 * `<Squiggle>` — soulignement ondulé sous un titre.
 * Référence : `oya-prototype/project/components.jsx` section 8.
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    color?: string
    width?: number
  }>(),
  { color: 'var(--oya-orange)', width: 220 },
)

const path = computed(
  () =>
    `M 4 6 C ${props.width * 0.25} 1, ${props.width * 0.5} 9, ${props.width * 0.75} 4 S ${props.width - 10} 7, ${props.width - 4} 4`,
)
</script>

<template>
  <svg
    :width="width"
    height="10"
    :viewBox="`0 0 ${width} 10`"
    aria-hidden="true"
    style="display: block; margin-top: 6px; overflow: visible"
  >
    <path :d="path" :stroke="color" stroke-width="2.6" fill="none" stroke-linecap="round" />
  </svg>
</template>
