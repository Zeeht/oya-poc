<script setup lang="ts">
/**
 * Pill « marché » E5 — variante visuelle selon la tension/croissance/émergence.
 * Référence : `oya-prototype/project/results.jsx` `<MarketStatus>`.
 */
import { computed } from 'vue'
import type { JobMarketStatus } from '~/types'

const props = defineProps<{
  kind: JobMarketStatus
  label: string
}>()

const config = computed(() => {
  switch (props.kind) {
    case 'tension':
      return { color: 'var(--oya-coral)' }
    case 'emerging':
      return { color: 'var(--oya-lime)' }
    case 'growth':
    case 'stable':
    default:
      return { color: 'var(--oya-green)' }
  }
})
</script>

<template>
  <div
    class="font-sans font-medium inline-flex items-center"
    :style="{
      gap: '8px',
      padding: '8px 12px',
      borderRadius: 'var(--radius-lg)',
      background: 'rgba(63,136,107,.06)',
      color: config.color,
      fontSize: '12.5px',
    }"
  >
    <svg
      v-if="kind === 'tension'"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3c1 5 4 6 4 10a4 4 0 11-8 0c0-2 2-3 2-6 1 1 2 1 2-4z" />
    </svg>
    <svg
      v-else-if="kind === 'emerging'"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21V10" />
      <path d="M12 10c-4 0-7-3-7-7 4 0 7 3 7 7z" />
      <path d="M12 13c4 0 7-3 7-7-4 0-7 3-7 7z" />
    </svg>
    <svg
      v-else
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 17 10 10 14 14 21 7" />
      <polyline points="14 7 21 7 21 14" />
    </svg>
    <span style="color: var(--oya-text); font-weight: 500">{{ label }}</span>
  </div>
</template>
