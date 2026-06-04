<script setup lang="ts">
/**
 * `<MetricCard>` — carte KPI du dashboard admin (V4.4).
 * Valeur en font-display + label eyebrow + sous-label optionnel (utilisé
 * notamment pour étiqueter les PROXYS — ex. « proxy : questionnaires soumis »).
 */
withDefaults(
  defineProps<{
    label: string
    value: string
    /** Note de contexte sous la valeur (sémantique, proxy, période). */
    sublabel?: string
    /** Couleur d'accent de la valeur. */
    accent?: string
  }>(),
  { sublabel: '', accent: 'var(--oya-night)' },
)
</script>

<template>
  <div class="metric-card">
    <Eyebrow>{{ label }}</Eyebrow>
    <p class="metric-value" :style="{ color: accent }">{{ value }}</p>
    <p v-if="sublabel" class="metric-sublabel">{{ sublabel }}</p>
  </div>
</template>

<style scoped>
.metric-card {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  padding: var(--sp-4) var(--sp-5);
  min-height: 112px;
  background: var(--oya-white);
  border: 1px solid var(--oya-line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}
.metric-value {
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(1.75rem, 2.5vw + 1rem, 2.5rem);
  line-height: var(--lh-tight);
  margin: 0;
}
.metric-sublabel {
  font-size: var(--fs-micro);
  color: var(--oya-text-muted);
  margin: 0;
}
</style>
