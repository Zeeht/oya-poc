<script setup lang="ts">
/**
 * Badge compétence E5 — kind="have" (vert) ou "gap" (orange). Icône check ou +.
 * Référence : `oya-prototype/project/results.jsx` `<SkillBadge>`.
 */
import { computed } from 'vue'

type Kind = 'have' | 'gap'

const props = defineProps<{
  kind: Kind
  label: string
}>()

const isHave = computed(() => props.kind === 'have')
</script>

<template>
  <span
    class="font-sans font-medium inline-flex items-center"
    :style="{
      gap: '8px',
      padding: '7px 12px',
      borderRadius: 'var(--radius-lg)',
      background: isHave ? 'rgba(172,203,65,.16)' : 'rgba(246,162,14,.14)',
      border: `1px solid ${isHave ? 'var(--oya-lime)' : 'var(--oya-orange)'}`,
      color: 'var(--oya-text)',
      fontSize: '13px',
      lineHeight: 1.3,
    }"
  >
    <span
      role="img"
      :aria-label="isHave ? 'Compétence acquise' : 'Compétence à développer'"
      :style="{
        color: isHave ? 'var(--oya-lime)' : 'var(--oya-orange)',
        display: 'inline-flex',
      }"
    >
      <svg
        v-if="isHave"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
      <svg
        v-else
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </span>
    {{ label }}
  </span>
</template>
