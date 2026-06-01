<script setup lang="ts">
/**
 * `<Eyebrow>` — petite étiquette label au-dessus des titres.
 * Référence : `oya-prototype/project/components.jsx` section 11.
 */
withDefaults(defineProps<{ color?: string }>(), { color: 'var(--oya-green)' })
</script>

<template>
  <span class="oya-eyebrow" :style="{ color }">
    <span class="oya-eyebrow-dot" />
    <slot />
  </span>
</template>

<style scoped>
.oya-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: var(--ls-eyebrow);
}
.oya-eyebrow-dot {
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
}
</style>
