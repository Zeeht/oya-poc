<script setup lang="ts">
/**
 * `<UiIcon>` — pictogramme ligne (Lucide-like) du registry partagé.
 * Le `kind` est une clé string (sérialisable vers Airtable).
 * Cf. `utils/icons.ts` pour la liste des kinds disponibles.
 */
import { computed } from 'vue'
import { getIconPaths } from '~/utils/icons'

const props = withDefaults(
  defineProps<{
    kind: string
    size?: number
    strokeWidth?: number
    color?: string
  }>(),
  { size: 20, strokeWidth: 1.6, color: 'currentColor' },
)

const paths = computed(() => getIconPaths(props.kind))
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    :stroke="color"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="(d, i) in paths" :key="i" :d="d" />
  </svg>
</template>
