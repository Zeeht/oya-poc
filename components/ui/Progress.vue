<script setup lang="ts">
/**
 * `<Progress>` — rail de progression hand-drawn (crayon vide + ink-pool tip).
 * Référence : `oya-prototype/project/components.jsx` section 2.
 */
import { computed } from 'vue'

const props = defineProps<{
  /** 0..1 */
  value: number
  label: string
}>()

const pct = computed(() => Math.max(0, Math.min(1, props.value)))
const tipX = computed(() => 4 + pct.value * 532)
const showFill = computed(() => pct.value > 0.02)
const fillPath = computed(
  () =>
    `M4 12 C 40 7, 90 16, ${tipX.value * 0.55} 10 S ${tipX.value * 0.85} 14, ${tipX.value} 10`,
)
</script>

<template>
  <div>
    <div class="oya-progress-header">
      <span class="oya-progress-label">{{ label }}</span>
      <span class="oya-progress-value">{{ Math.round(pct * 100) }} %</span>
    </div>
    <svg
      viewBox="0 0 540 22"
      width="100%"
      height="22"
      aria-hidden="true"
      style="display: block; overflow: visible"
    >
      <!-- Empty rail -->
      <path
        d="M4 12 C 60 7, 130 16, 200 11 S 320 16, 400 11 S 500 14, 536 11"
        stroke="var(--oya-stroke-empty)"
        stroke-width="2.2"
        fill="none"
        stroke-linecap="round"
      />
      <!-- Fill -->
      <template v-if="showFill">
        <path
          :d="fillPath"
          stroke="var(--oya-orange)"
          stroke-width="6"
          fill="none"
          opacity="0.32"
          stroke-linecap="round"
        />
        <path
          :d="fillPath"
          stroke="var(--oya-orange)"
          stroke-width="3"
          fill="none"
          stroke-linecap="round"
        />
        <circle :cx="tipX" cy="10" r="4" fill="var(--oya-orange)" />
        <circle :cx="tipX" cy="10" r="8" fill="var(--oya-orange)" opacity="0.22" />
      </template>
    </svg>
  </div>
</template>

<style scoped>
.oya-progress-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 6px;
}
.oya-progress-label {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 11px;
  letter-spacing: var(--ls-eyebrow);
  text-transform: uppercase;
  color: var(--oya-night);
}
.oya-progress-value {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 16px;
  color: var(--oya-orange);
}
</style>
