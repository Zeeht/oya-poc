<script setup lang="ts">
/**
 * `<Display>` — heading display Aller Display/Fredoka uppercase.
 * Référence : `oya-prototype/project/components.jsx` section 11.
 *
 * `as` permet de garder la sémantique HTML (h1/h2/h3) tout en partageant les
 * mêmes propriétés visuelles.
 */
withDefaults(
  defineProps<{
    size?: number
    color?: string
    as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'
  }>(),
  { size: 30, color: 'var(--oya-night)', as: 'h1' },
)
</script>

<template>
  <component
    :is="as"
    :style="{
      fontFamily: 'var(--font-display)',
      fontWeight: 500,
      textTransform: 'uppercase',
      letterSpacing: 'var(--ls-display)',
      lineHeight: 1.18,
      color,
      margin: 0,
      fontSize: `${size}px`,
    }"
  >
    <slot />
  </component>
</template>
