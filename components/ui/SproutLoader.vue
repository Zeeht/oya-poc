<script setup lang="ts">
/**
 * `<SproutLoader>` — graine qui pousse, ne tourne pas (charte hand-drawn,
 * pas de spinner SaaS). Animation `oyaSprout` en boucle 2.6s.
 * Référence : `oya-prototype/project/components.jsx` section 3.
 */
withDefaults(defineProps<{ size?: number }>(), { size: 64 })
</script>

<template>
  <svg
    viewBox="-32 -32 64 64"
    :width="size"
    :height="size"
    aria-hidden="true"
    style="overflow: visible"
  >
    <!-- Soil lines -->
    <path
      d="M -28 10 C -16 8, -2 12, 10 9 S 26 11, 28 10"
      stroke="var(--oya-soil)"
      stroke-width="2"
      fill="none"
      stroke-linecap="round"
    />
    <path
      d="M -26 13 C -14 12, 0 14, 14 12 S 24 14, 27 13"
      stroke="var(--oya-soil)"
      stroke-width="1.2"
      fill="none"
      stroke-linecap="round"
      opacity="0.55"
    />
    <!-- Roots -->
    <g
      stroke="var(--oya-soil-deep)"
      stroke-width="1.4"
      fill="none"
      stroke-linecap="round"
      opacity="0.7"
    >
      <path d="M 0 10 C -2 16, -6 20, -10 24" />
      <path d="M 0 10 C 2 17, 6 21, 9 25" />
      <path d="M 0 10 C 0 18, -1 22, -1 26" />
    </g>
    <!-- Seed -->
    <ellipse cx="0" cy="10" rx="3.2" ry="2.2" fill="var(--oya-soil-deep)" />
    <!-- Growing sprout (animated via tokens.css @keyframes oyaSprout) -->
    <g class="oya-sprout-anim">
      <path
        d="M 0 10 C -1 4, 1 -2, 0 -8 S -1 -16, 0 -22"
        stroke="var(--oya-green)"
        stroke-width="2.4"
        fill="none"
        stroke-linecap="round"
      />
      <path d="M 0 -4 C -8 -6, -12 -2, -10 4 C -4 4, -1 0, 0 -4 Z" fill="var(--oya-lime)" />
      <path d="M 0 -14 C 9 -16, 13 -10, 11 -4 C 4 -5, 1 -10, 0 -14 Z" fill="var(--oya-lime)" />
      <circle cx="0" cy="-22" r="2.4" fill="var(--oya-orange)" />
    </g>
  </svg>
</template>

<style scoped>
.oya-sprout-anim {
  transform-origin: 0 10px;
  transform-box: fill-box;
  animation: oyaSprout 2.6s var(--ease-out) infinite;
}
@media (prefers-reduced-motion: reduce) {
  .oya-sprout-anim {
    animation: none;
  }
}
</style>
