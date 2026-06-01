<script setup lang="ts">
/**
 * SproutCircle E4 — anneau de progression hand-drawn avec une graine qui
 * pousse au centre (la tige scale-up avec le pourcentage).
 * Référence : `oya-prototype/project/loading.jsx` `<SproutCircle>`.
 */
import { computed } from 'vue'

const props = defineProps<{
  /** 0..100 */
  pct: number
}>()

const RADIUS = 76
const CIRC = 2 * Math.PI * RADIUS

const dash = computed(() => (props.pct / 100) * CIRC)

const grow = computed(() => Math.max(0.18, props.pct / 100))
const stemTransform = computed(
  () =>
    `translateY(${(1 - grow.value) * 24}px) scaleY(${grow.value})`,
)
</script>

<template>
  <div style="position: relative; width: 200px; height: 200px">
    <svg viewBox="-100 -100 200 200" width="200" height="200" aria-hidden="true">
      <!-- Wobbly track -->
      <g
        stroke="var(--oya-line)"
        stroke-width="2"
        fill="none"
        stroke-linecap="round"
      >
        <path d="M -68 -36 C -78 -56, -58 -76, -38 -76" />
        <path d="M 38 -76 C 58 -74, 76 -58, 78 -38" />
        <path d="M 78 38 C 76 58, 58 76, 38 78" />
        <path d="M -38 78 C -58 76, -76 58, -78 38" />
      </g>
      <!-- Fill arc + halo -->
      <circle
        :r="RADIUS"
        fill="none"
        stroke="var(--oya-orange)"
        stroke-width="5"
        stroke-linecap="round"
        :stroke-dasharray="`${dash} ${CIRC}`"
        transform="rotate(-90)"
        :style="{ transition: 'stroke-dasharray 380ms var(--ease-out)' }"
      />
      <circle
        :r="RADIUS"
        fill="none"
        stroke="var(--oya-orange)"
        stroke-width="10"
        stroke-linecap="round"
        :stroke-dasharray="`${dash} ${CIRC}`"
        transform="rotate(-90)"
        opacity="0.22"
        :style="{ transition: 'stroke-dasharray 380ms var(--ease-out)' }"
      />

      <!-- Wheat at center -->
      <g style="transform-origin: 0 60px; transform-box: fill-box">
        <ellipse cx="0" cy="42" rx="36" ry="6" fill="var(--oya-soil)" opacity="0.55" />
        <g
          :style="{
            transform: stemTransform,
            transformOrigin: '0 42px',
            transition: 'transform 380ms var(--ease-out)',
          }"
        >
          <path
            d="M 0 42 C -2 20, 2 0, 0 -28"
            stroke="var(--oya-green)"
            stroke-width="3.4"
            fill="none"
            stroke-linecap="round"
          />
          <path
            d="M 0 18 C -16 14, -22 22, -18 30 C -8 30, -2 26, 0 18 Z"
            fill="var(--oya-lime)"
          />
          <path
            d="M 0 0 C 18 -4, 24 6, 20 14 C 8 14, 2 8, 0 0 Z"
            fill="var(--oya-lime)"
          />
          <g transform="translate(0, -28)">
            <ellipse cx="0" cy="0" rx="4" ry="6" fill="var(--oya-orange)" />
            <path
              d="M -3 -4 L -6 -8 M 3 -4 L 6 -8 M 0 -8 L 0 -12 M -3 0 L -7 -2 M 3 0 L 7 -2"
              stroke="var(--oya-orange)"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </g>
        </g>
      </g>

      <text
        x="0"
        y="92"
        text-anchor="middle"
        :style="{
          fontFamily: 'var(--font-display)',
          fontWeight: 500,
          fontSize: '18px',
          fill: 'var(--oya-orange)',
          letterSpacing: '0.02em',
        }"
      >
        {{ pct }} %
      </text>
    </svg>
  </div>
</template>
