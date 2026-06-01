<script setup lang="ts">
/**
 * `<ScoreRing>` — anneau de score hand-drawn avec libellé central.
 * Référence : `oya-prototype/project/components.jsx` section 4.
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 0..100 */
    value: number
    color?: string
    size?: number
  }>(),
  { color: 'var(--oya-green)', size: 56 },
)

const CIRC = 138
const dash = computed(() => (props.value / 100) * CIRC)
const innerFontSize = computed(() => props.size * 0.3)
const pctFontSize = computed(() => props.size * 0.18)
</script>

<template>
  <div :style="{ position: 'relative', width: `${size}px`, height: `${size}px`, flexShrink: 0 }">
    <svg
      viewBox="-30 -30 60 60"
      :style="{ width: '100%', height: '100%', overflow: 'visible' }"
    >
      <!-- Empty wobbly track (4 arcs) -->
      <g
        stroke="var(--oya-stroke-empty)"
        stroke-width="2"
        fill="none"
        stroke-linecap="round"
      >
        <path d="M -20 -8 C -22 -16, -14 -22, -6 -22" />
        <path d="M 6 -22 C 14 -21, 21 -14, 22 -6" />
        <path d="M 22 6 C 21 14, 14 21, 6 22" />
        <path d="M -6 22 C -14 21, -21 14, -22 6" />
      </g>
      <!-- Filled portion -->
      <path
        d="M -2 -22 C 12 -22, 22 -10, 22 0 C 22 12, 12 22, 0 22 C -12 22, -22 12, -22 0 C -22 -10, -12 -21, -2 -22 Z"
        fill="none"
        :stroke="color"
        stroke-width="3"
        stroke-linecap="round"
        :stroke-dasharray="`${dash} 200`"
        stroke-dashoffset="-2"
        transform="rotate(-90)"
      />
      <circle cx="-1.5" cy="-22" r="3" :fill="color" />
    </svg>
    <div class="oya-ring-label" :style="{ fontSize: `${innerFontSize}px` }">
      {{ value }}<span :style="{ fontSize: `${pctFontSize}px` }">%</span>
    </div>
  </div>
</template>

<style scoped>
.oya-ring-label {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  font-weight: 500;
  color: var(--oya-night);
}
.oya-ring-label span {
  vertical-align: top;
  margin-left: 1px;
}
</style>
