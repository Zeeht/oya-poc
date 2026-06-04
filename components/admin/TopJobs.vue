<script setup lang="ts">
/**
 * `<TopJobs>` — top 3 des métiers les plus matchés (V4.4).
 * Fréquence d'apparition dans `Responses.top_3` (agrégée côté serveur).
 */
interface TopJob {
  title: string
  count: number
}

defineProps<{ jobs: TopJob[] }>()

const RANK_COLORS = ['var(--oya-orange)', 'var(--oya-green)', 'var(--oya-lime)']
</script>

<template>
  <ol class="topjobs">
    <li v-for="(job, i) in jobs" :key="job.title" class="topjobs-row">
      <span class="topjobs-rank" :style="{ background: RANK_COLORS[i] ?? 'var(--oya-stone)' }">
        {{ i + 1 }}
      </span>
      <span class="topjobs-title">{{ job.title }}</span>
      <span class="topjobs-count">{{ job.count }}×</span>
    </li>
    <li v-if="jobs.length === 0" class="topjobs-empty">Aucun diagnostic scoré pour l’instant.</li>
  </ol>
</template>

<style scoped>
.topjobs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
}
.topjobs-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
}
.topjobs-rank {
  flex: none;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--oya-white);
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--fs-small);
}
.topjobs-title {
  flex: 1;
  font-size: var(--fs-small);
  font-weight: 500;
  color: var(--oya-night);
}
.topjobs-count {
  font-family: var(--font-display);
  font-weight: 500;
  color: var(--oya-text-muted);
}
.topjobs-empty {
  font-size: var(--fs-small);
  color: var(--oya-text-muted);
}
</style>
