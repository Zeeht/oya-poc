<script setup lang="ts">
/** Ornement graine (ellipse rotated). */
withDefaults(
  defineProps<{
    size?: number
    color?: string
  }>(),
  { size: 14, color: 'var(--oya-coral)' },
)
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 14 14" aria-hidden="true">
    <ellipse cx="7" cy="7" rx="3" ry="2" :fill="color" transform="rotate(-15 7 7)" />
  </svg>
</template>
