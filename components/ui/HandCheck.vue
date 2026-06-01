<script setup lang="ts">
/**
 * `<HandCheck>` — case à cocher hand-drawn dans un cercle wobbly.
 * Référence : `oya-prototype/project/components.jsx` section 5.
 */
withDefaults(
  defineProps<{
    checked?: boolean
    color?: string
    size?: number
  }>(),
  {
    checked: false,
    color: 'var(--oya-green)',
    size: 30,
  },
)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 30 30"
    aria-hidden="true"
    style="overflow: visible"
  >
    <path
      d="M 4 16 C 2 6, 12 2, 18 3 C 26 5, 28 14, 26 22 C 22 27, 10 27, 5 22 C 2 19, 3 17, 4 16 Z"
      :stroke="checked ? color : 'var(--oya-stroke-pencil)'"
      stroke-width="2"
      fill="#fff"
    />
    <path
      v-if="checked"
      d="M 9 16 Q 12 19, 14 21 Q 18 14, 23 9"
      :stroke="color"
      stroke-width="2.6"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>
