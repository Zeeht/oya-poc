<script setup lang="ts">
/**
 * `<Frame>` — fond hand-drawn (path SVG cubic-bezier wobbly) qui se positionne
 * en `inset:0 z-index:-1` derrière son parent. Le parent doit avoir
 * `position: relative` et `isolation: isolate`.
 *
 * Quatre variantes de path pour éviter que les cards adjacentes paraissent
 * identiques. Le choix se fait sur un hash stable des couleurs.
 *
 * Cf. `oya-prototype/project/components.jsx` section 1 pour la référence.
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    stroke?: string
    fill?: string
    strokeWidth?: number
    /** Trait léger sur le bord supérieur, pour l'effet "double pass" crayon */
    doubleStroke?: boolean
    doubleStrokeColor?: string
    variant?: 'rect' | 'pill'
    /** Pour les cards hautes : le path est étiré sans rendre la double-stroke interne */
    tall?: boolean
  }>(),
  {
    stroke: 'var(--oya-stroke-soft)',
    fill: '#fff',
    strokeWidth: 2,
    doubleStroke: false,
    doubleStrokeColor: undefined,
    variant: 'rect',
    tall: false,
  },
)

const PATHS = {
  rect: [
    'M 8 10 C 110 6, 320 12, 532 8 C 535 24, 532 42, 534 54 C 380 56, 160 54, 6 56 C 9 40, 5 24, 8 10 Z',
    'M 6 12 C 120 8, 300 14, 534 10 C 532 26, 535 42, 532 54 C 360 56, 140 54, 8 56 C 11 38, 5 24, 6 12 Z',
    'M 8 8 C 100 12, 320 6, 532 12 C 530 28, 534 44, 532 54 C 380 56, 160 56, 6 54 C 9 38, 5 22, 8 8 Z',
    'M 6 10 C 110 6, 280 14, 534 8 C 532 26, 535 42, 532 54 C 360 56, 140 54, 8 56 C 11 38, 5 24, 6 10 Z',
  ],
  pill: ['M 10 6 C 60 3, 130 4, 172 8 C 176 18, 175 32, 170 42 C 120 45, 50 44, 8 41 C 4 32, 5 16, 10 6 Z'],
} as const

/** Hash stable sur stroke+fill pour piocher un variant de path déterministe. */
const hashIndex = (s: string, mod: number): number => {
  let sum = 0
  for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i)
  return Math.abs(sum) % mod
}

const viewBox = computed(() => (props.variant === 'pill' ? '0 0 180 48' : '0 0 540 60'))

const path = computed(() => {
  const arr = PATHS[props.variant]
  return arr[hashIndex(props.stroke + props.fill, arr.length)] ?? arr[0]
})

const useDoubleRect = computed(() => props.doubleStroke && !props.tall && props.variant === 'rect')
const usePillStroke = computed(() => props.doubleStroke && props.variant === 'pill')

const dblColor = computed(() => props.doubleStrokeColor ?? props.stroke)
const dblPillColor = computed(() => props.doubleStrokeColor ?? 'var(--oya-pill-double-stroke)')
</script>

<template>
  <svg
    :viewBox="viewBox"
    preserveAspectRatio="none"
    aria-hidden="true"
    class="oya-frame"
  >
    <path
      :d="path"
      :stroke="stroke"
      :stroke-width="strokeWidth"
      :fill="fill"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      v-if="useDoubleRect"
      d="M 12 6 C 110 3, 320 7, 530 4"
      :stroke="dblColor"
      stroke-width="1.2"
      fill="none"
      stroke-linecap="round"
      opacity="0.5"
    />
    <path
      v-if="usePillStroke"
      d="M 14 10 C 60 7, 130 8, 168 12"
      :stroke="dblPillColor"
      stroke-width="1.2"
      fill="none"
      stroke-linecap="round"
      opacity="0.7"
    />
  </svg>
</template>

<style scoped>
.oya-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  overflow: visible;
}
</style>
