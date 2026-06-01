<script setup lang="ts">
/** Ornement soleil. */
withDefaults(defineProps<{ size?: number }>(), { size: 22 })
</script>

<template>
  <svg :width="size" :height="size" viewBox="-12 -12 24 24" aria-hidden="true">
    <circle r="6" fill="var(--oya-orange)" />
    <g stroke="var(--oya-orange)" stroke-width="1.6" stroke-linecap="round">
      <path d="M0 -10 l 0 -1.5" />
      <path d="M8 -7 l 1 -1" />
      <path d="M10 0 l 1.5 0" />
      <path d="M8 7 l 1 1" />
      <path d="M0 10 l 0 1.5" />
      <path d="M-8 7 l -1 1" />
      <path d="M-10 0 l -1.5 0" />
      <path d="M-8 -7 l -1 -1" />
    </g>
  </svg>
</template>
