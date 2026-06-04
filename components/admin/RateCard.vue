<script setup lang="ts">
/**
 * `<RateCard>` — carte KPI « taux » avec jauge anneau hand-drawn (V4 polish).
 * Réutilise `<ScoreRing>` (charte). `rate` est un ratio 0..1 ou null
 * (dénominateur 0) → affiche un tiret.
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    /** Ratio 0..1, ou null si non calculable. */
    rate: number | null
    sublabel?: string
    color?: string
  }>(),
  { sublabel: '', color: 'var(--oya-green)' },
)

const pct = computed(() =>
  props.rate === null ? null : Math.round(Math.min(Math.max(props.rate, 0), 1) * 100),
)
</script>

<template>
  <div class="rate-card">
    <div class="rate-text">
      <Eyebrow>{{ label }}</Eyebrow>
      <p v-if="sublabel" class="rate-sublabel">{{ sublabel }}</p>
    </div>
    <ScoreRing v-if="pct !== null" :value="pct" :color="color" :size="76" />
    <p v-else class="rate-empty">—</p>
  </div>
</template>

<style scoped>
.rate-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-4);
  padding: var(--sp-4) var(--sp-5);
  min-height: 112px;
  background: var(--oya-white);
  border: 1px solid var(--oya-line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}
.rate-text {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  min-width: 0;
}
.rate-sublabel {
  font-size: var(--fs-micro);
  color: var(--oya-text-muted);
  margin: 0;
}
.rate-empty {
  font-family: var(--font-display);
  font-size: 2rem;
  color: var(--oya-text-muted);
  margin: 0;
}
</style>
