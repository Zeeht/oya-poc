<script setup lang="ts">
/** Ornement feuille (accent décoratif). */
withDefaults(defineProps<{ size?: number }>(), { size: 22 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 22 22" aria-hidden="true">
    <path d="M2 18 C 4 10, 9 5, 18 4 C 19 11, 14 18, 6 19 Z" fill="var(--oya-lime)" />
    <path
      d="M4 18 Q 10 12, 17 6"
      stroke="var(--oya-green)"
      stroke-width="1.2"
      fill="none"
      stroke-linecap="round"
    />
  </svg>
</template>
