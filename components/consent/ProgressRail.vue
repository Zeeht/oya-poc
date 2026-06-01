<script setup lang="ts">
/**
 * Progress rail E2 — version horizontale ultra-fine pour le pré-questionnaire,
 * affiche « Étape 0 / N ». Variante du Progress hand-drawn.
 * Référence : `oya-prototype/project/consent.jsx` `<ProgressRail>`.
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 0..1 — typiquement 0.001 sur E2 */
    value: number
    label: string
    total: number
  }>(),
  {},
)

const pct = computed(() => Math.max(0, Math.min(1, props.value)))
const showFill = computed(() => pct.value > 0.02)
</script>

<template>
  <div>
    <div class="flex justify-between items-baseline" style="margin-bottom: 8px">
      <span
        class="font-sans font-semibold uppercase text-night"
        style="font-size: 11px; letter-spacing: 0.08em"
      >
        {{ label }}
      </span>
      <span
        class="font-sans font-semibold text-muted"
        style="font-size: 11px; letter-spacing: 0.06em"
      >
        Étape 0 / {{ total }}
      </span>
    </div>
    <svg
      viewBox="0 0 540 18"
      width="100%"
      height="14"
      aria-hidden="true"
      style="display: block; overflow: visible"
    >
      <path
        d="M4 9 C 60 4, 130 13, 200 8 S 320 13, 400 8 S 500 11, 536 8"
        stroke="var(--oya-line)"
        stroke-width="2.2"
        fill="none"
        stroke-linecap="round"
      />
      <path
        v-if="showFill"
        :d="`M4 9 C 40 4, 90 13, ${pct * 532} 8`"
        stroke="var(--oya-orange)"
        stroke-width="3"
        fill="none"
        stroke-linecap="round"
      />
    </svg>
  </div>
</template>
