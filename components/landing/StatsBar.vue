<script setup lang="ts">
/**
 * StatsBar E1 — 4 KPI animés au scroll, fond night. Séparateurs verticaux
 * entre les colonnes (sauf première). Format FR (espace insécable).
 * Référence : `oya-prototype/project/landing.jsx` `<StatsBar>`.
 */
const stats = [
  { n: 3.5, decimals: 1, suffix: ' M', l: 'actifs concernés par la transition alimentaire' },
  { n: 55, decimals: 0, suffix: ' %', l: 'des recrutements du secteur sont difficiles' },
  { n: 86, decimals: 0, suffix: ' %', l: 'des actifs veulent un métier à impact' },
  {
    n: 97,
    decimals: 0,
    suffix: ' %',
    l: 'de satisfaction des participants Cols Verts (2022—2024)',
  },
] as const
</script>

<template>
  <section class="bg-night text-white">
    <div
      class="oya-stats max-w-[1200px] mx-auto grid"
      style="padding: 44px 24px; grid-template-columns: repeat(4, 1fr); gap: 32px"
    >
      <Reveal
        v-for="(s, i) in stats"
        :key="i"
        as="div"
        :delay="i * 120"
        :threshold="0.5"
        :style="{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          paddingLeft: i === 0 ? '0' : '24px',
          borderLeft: i === 0 ? 'none' : '1px solid rgba(255,255,255,.12)',
        }"
      >
        <div
          class="font-display font-medium"
          style="
            font-size: clamp(32px, 3.5vw, 44px);
            color: var(--oya-orange);
            line-height: 1;
            letter-spacing: 0.01em;
          "
        >
          <CountUp
            :end="s.n"
            :decimals="s.decimals"
            :suffix="s.suffix"
            :duration="1400"
            separator=" "
          />
        </div>
        <div
          class="font-sans"
          style="font-size: 13px; color: rgba(255, 255, 255, 0.78); line-height: 1.45"
        >
          {{ s.l }}
        </div>
      </Reveal>
    </div>
  </section>
</template>

<style scoped>
@media (max-width: 960px) {
  .oya-stats {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 28px 24px !important;
  }
  .oya-stats > div {
    border-left: none !important;
    padding-left: 0 !important;
  }
}
@media (max-width: 720px) {
  .oya-stats {
    padding: 32px 22px !important;
    gap: 24px 20px !important;
  }
}
</style>
