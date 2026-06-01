<script setup lang="ts">
/**
 * Icône grand format métier E5 — 3 styles line-art (project, network, kitchen).
 * Référence : `oya-prototype/project/results.jsx` `<MetierIcon>`.
 */
import type { MetierIconKind } from '~/types'

withDefaults(
  defineProps<{
    kind: MetierIconKind
    color?: string
    size?: number
  }>(),
  { color: 'var(--oya-green)', size: 36 },
)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 48 48"
    fill="none"
    :stroke="color"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <template v-if="kind === 'project'">
      <path d="M14 10h20v30H14z" />
      <path d="M19 10v-2c0-1 1-2 2-2h6c1 0 2 1 2 2v2" />
      <path d="M19 20h14M19 26h14M19 32h9" />
      <circle cx="36" cy="33" r="4" :fill="color" stroke="none" />
    </template>
    <template v-else-if="kind === 'network'">
      <circle cx="24" cy="24" r="6" />
      <circle cx="10" cy="14" r="4" />
      <circle cx="38" cy="14" r="4" />
      <circle cx="10" cy="36" r="4" />
      <circle cx="38" cy="36" r="4" />
      <path d="M14 16l6 4M34 16l-6 4M14 34l6-4M34 34l-6-4" />
    </template>
    <template v-else-if="kind === 'kitchen'">
      <path
        d="M12 26c-3 0-6-3-6-7s3-7 7-7c1-3 4-5 7-5 2 0 4 1 5 3 1-2 3-3 5-3 4 0 7 3 7 7 4 0 7 3 7 7s-3 7-6 7"
      />
      <path d="M12 26h24v10c0 2-1 4-3 4H15c-2 0-3-2-3-4z" />
      <path d="M16 32v6M24 32v6M32 32v6" />
    </template>
    <template v-else-if="kind === 'field'">
      <path d="M4 32 L24 12 L44 32" />
      <path d="M4 32 L44 32 L44 42 L4 42 Z" />
      <path d="M14 24 L34 24" />
    </template>
    <template v-else>
      <!-- logistic fallback -->
      <path d="M6 14 L24 6 L42 14 L42 34 L24 42 L6 34 Z" />
      <path d="M6 14 L24 22 L42 14 M24 22 L24 42" />
    </template>
  </svg>
</template>
