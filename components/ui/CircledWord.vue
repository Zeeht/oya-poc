<script setup lang="ts">
/**
 * `<CircledWord>` — mot souligné par un cercle hand-drawn intentionnellement
 * non fermé. Utilisé dans les titres pour highlight un mot-clé.
 * Référence : `oya-prototype/project/components.jsx` section 7.
 */
withDefaults(defineProps<{ color?: string }>(), { color: 'var(--oya-coral)' })
</script>

<template>
  <span class="oya-circled">
    <slot />
    <svg
      viewBox="0 0 120 50"
      preserveAspectRatio="none"
      aria-hidden="true"
      class="oya-circled-svg"
    >
      <path
        d="M 14 26 C 8 12, 40 4, 78 6 C 110 9, 116 28, 102 42 C 80 50, 30 48, 12 36 C 6 30, 6 26, 18 22"
        :stroke="color"
        stroke-width="2.2"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </span>
</template>

<style scoped>
.oya-circled {
  position: relative;
  display: inline-block;
  padding: 0 8px;
  white-space: nowrap;
  vertical-align: baseline;
}
.oya-circled-svg {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
