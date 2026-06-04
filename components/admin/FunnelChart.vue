<script setup lang="ts">
/**
 * `<FunnelChart>` — funnel horizontal du dashboard admin (V4.4, style minimal).
 * Barres simples (pas de lib chart — plan §9). Largeur relative à la 1re
 * étape, **bornée à 100 %** : une étape peut dépasser l'entrée du funnel
 * (ex. plusieurs leads par profil) — la barre sature, le pourcentage dit vrai.
 */
import { computed } from 'vue'

interface FunnelStep {
  label: string
  value: number
}

const props = defineProps<{ steps: FunnelStep[] }>()

const BAR_COLORS = [
  'var(--oya-orange)',
  'var(--oya-green)',
  'var(--oya-lime)',
  'var(--oya-coral)',
]

const rows = computed(() => {
  const first = props.steps[0]?.value ?? 0
  return props.steps.map((s, i) => {
    const prev = i > 0 ? props.steps[i - 1]!.value : first
    return {
      ...s,
      color: BAR_COLORS[i % BAR_COLORS.length],
      /** Largeur relative à l'entrée, bornée [4, 100] (toujours lisible, jamais de débordement). */
      widthPct: first > 0 ? Math.min(Math.max((s.value / first) * 100, 4), 100) : 4,
      /** Taux de passage depuis l'étape précédente (peut dépasser 100). */
      stepPct: i > 0 && prev > 0 ? Math.round((s.value / prev) * 100) : null,
    }
  })
})
</script>

<template>
  <div class="funnel" role="img" :aria-label="`Funnel : ${steps.map((s) => `${s.label} ${s.value}`).join(', ')}`">
    <div v-for="row in rows" :key="row.label" class="funnel-row">
      <div class="funnel-head">
        <span class="funnel-label">{{ row.label }}</span>
        <span class="funnel-value">
          {{ row.value }}
          <span v-if="row.stepPct !== null" class="funnel-pct" title="Par rapport à l'étape précédente">
            · {{ row.stepPct }} %
          </span>
        </span>
      </div>
      <div class="funnel-track">
        <div class="funnel-bar" :style="{ width: `${row.widthPct}%`, background: row.color }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.funnel {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}
.funnel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--sp-3);
  margin-bottom: var(--sp-1);
}
.funnel-label {
  font-size: var(--fs-small);
  font-weight: 500;
  color: var(--oya-night);
}
.funnel-value {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--fs-body);
  color: var(--oya-night);
  white-space: nowrap;
}
.funnel-pct {
  font-family: var(--font-sans);
  font-weight: 400;
  font-size: var(--fs-micro);
  color: var(--oya-text-muted);
}
.funnel-track {
  width: 100%;
  height: 10px;
  background: var(--oya-bg-cream-deep);
  border-radius: var(--radius-pill);
  overflow: hidden;
}
.funnel-bar {
  height: 100%;
  border-radius: var(--radius-pill);
  transition: width var(--dur-slow) var(--ease-out);
}
</style>
