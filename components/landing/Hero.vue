<script setup lang="ts">
/**
 * Hero E1 — grid 2 colonnes (carousel | content). Côté gauche un carrousel
 * de 3 photos terrain + un pill hand-drawn « De la fourche à la fourchette »
 * en haut-gauche. Côté droit le titre, squiggle, copy, CTAs et trust meta.
 * Référence : `oya-prototype/project/landing.jsx` `<Hero>`.
 */
defineEmits<{ (e: 'cta'): void }>()

const slides = [
  { src: '/assets/hero-fields.jpg', alt: 'Champs de maraîchage', width: 1400, height: 933 },
  { src: '/assets/hero-maraichage.jpg', alt: 'Maraîchère récoltant des légumes', width: 933, height: 1400 },
  { src: '/assets/hero-cuisine.jpg', alt: 'Cuisinière en restauration collective', width: 933, height: 1400 },
]

const scrollToHow = () => {
  document.getElementById('how')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <section class="oya-hero bg-cream border-b border-line">
    <div
      class="oya-hero-grid max-w-[1200px] mx-auto grid"
      style="grid-template-columns: 55fr 45fr; min-height: 560px"
    >
      <!-- Photo carousel left -->
      <div class="relative overflow-hidden" style="min-height: 360px">
        <HeroCarousel
          :slides="slides"
          :interval="5000"
          aria-label="Photos de la transition alimentaire"
        />
        <!-- Pill overlay top-left -->
        <div
          class="absolute z-[3] inline-flex items-center"
          style="top: 24px; left: 24px; padding: 8px 18px; gap: 10px; isolation: isolate"
        >
          <Frame
            variant="pill"
            fill="#fff"
            stroke="var(--oya-green)"
            double-stroke
            double-stroke-color="var(--oya-lime)"
          />
          <LeafAccent :size="14" />
          <span
            class="font-sans font-semibold uppercase"
            style="font-size: 11px; letter-spacing: 0.08em; color: var(--oya-green)"
          >
            De la fourche à la fourchette
          </span>
        </div>
      </div>

      <!-- Content right -->
      <div
        class="oya-hero-content flex flex-col justify-center"
        style="padding: 56px 48px 64px"
      >
        <Eyebrow color="var(--oya-coral)">Outil de diagnostic gratuit</Eyebrow>

        <h1
          class="font-display font-medium uppercase text-night"
          style="
            font-size: clamp(34px, 4vw, 52px);
            line-height: 1.08;
            letter-spacing: 0.01em;
            margin: 12px 0 0;
            text-wrap: pretty;
          "
        >
          Et si votre prochain métier
          <CircledWord color="var(--oya-orange)">nourrissait</CircledWord> le monde&nbsp;?
        </h1>

        <Squiggle color="var(--oya-lime)" :width="180" />

        <p
          class="text-ink"
          style="margin-top: 18px; font-size: 16px; line-height: 1.6; max-width: 460px"
        >
          6&nbsp;minutes. 13&nbsp;questions. Des recommandations de métiers de la transition
          alimentaire adaptées à votre profil — avec les formations disponibles pour y accéder.
        </p>

        <div class="flex flex-wrap" style="gap: 12px; margin-top: 28px">
          <HandButton variant="primary" size="lg" @click="$emit('cta')">
            Commencer le diagnostic
            <template #icon-right>
              <ArrowRight :size="16" color="#fff" />
            </template>
          </HandButton>
          <HandButton variant="ghost" size="lg" @click="scrollToHow">
            Voir comment ça marche
          </HandButton>
        </div>

        <div
          class="flex flex-wrap items-center text-muted"
          style="margin-top: 22px; gap: 8px 18px; font-size: 13px"
        >
          <span class="inline-flex items-center" style="gap: 6px">
            <SeedAccent :size="10" color="var(--oya-green)" /> Conçu avec Les Cols Verts
          </span>
          <span class="oya-dot" aria-hidden="true" />
          <span>100&nbsp;% gratuit &amp; confidentiel</span>
          <span class="oya-dot" aria-hidden="true" />
          <span>Sans inscription préalable</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.oya-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--oya-line);
  display: inline-block;
}
@media (max-width: 960px) {
  .oya-hero-grid {
    grid-template-columns: 1fr !important;
  }
  .oya-hero-grid > div:first-child {
    min-height: 280px !important;
  }
  .oya-hero-content {
    padding: 40px 32px 48px !important;
  }
}
@media (max-width: 720px) {
  .oya-hero-content {
    padding: 32px 22px 44px !important;
  }
}
</style>
