<script setup lang="ts">
/**
 * `<HandRadio>` — radio hand-drawn (cercle wobbly + ovale rempli).
 * Référence : `oya-prototype/project/components.jsx` section 5.
 */
withDefaults(
  defineProps<{
    checked?: boolean
    color?: string
  }>(),
  { checked: false, color: 'var(--oya-green)' },
)
</script>

<template>
  <svg width="26" height="26" viewBox="0 0 30 30" aria-hidden="true" style="overflow: visible">
    <path
      d="M 4 16 C 2 6, 12 2, 18 3 C 26 5, 28 14, 26 22 C 22 27, 10 27, 5 22 C 2 19, 3 17, 4 16 Z"
      :stroke="checked ? color : 'var(--oya-stroke-pencil)'"
      stroke-width="2"
      fill="#fff"
    />
    <path
      v-if="checked"
      d="M 8 14 C 8 9, 14 7, 19 9 C 23 12, 22 19, 17 21 C 12 22, 7 19, 8 14 Z"
      :fill="color"
    />
  </svg>
</template>
