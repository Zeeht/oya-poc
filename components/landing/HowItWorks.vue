<script setup lang="ts">
/**
 * HowItWorks E1 — 3 étapes hand-drawn, chaque card a un Frame de fond,
 * un grand chiffre coloré accent + ornement (seed/sun/leaf), un titre
 * uppercase, un body, et un meta avec hairline top.
 * Référence : `oya-prototype/project/landing.jsx` `<HowItWorks>`.
 */
import { computed } from 'vue'

const steps = [
  {
    n: '01',
    title: 'Répondez à 15 questions',
    body: 'Votre situation, vos compétences, vos contraintes pratiques (territoire, disponibilité, rapport au travail physique). Simple et rapide.',
    meta: 'Durée : ~ 6 minutes',
    accent: 'var(--oya-coral)',
    ornament: 'seed' as const,
  },
  {
    n: '02',
    title: 'Analyse par IA',
    body: 'Notre algorithme croise votre profil avec 80+ métiers référencés et leurs compétences requises.',
    meta: 'Durée : ~ 5 secondes',
    accent: 'var(--oya-orange)',
    ornament: 'sun' as const,
  },
  {
    n: '03',
    title: 'Vos recommandations',
    body: 'Top 3 métiers personnalisés, écart de compétences et formations disponibles pour vous reconvertir.',
    meta: 'Résultats immédiats',
    accent: 'var(--oya-green)',
    ornament: 'leaf' as const,
  },
] as const

// Dérivation : couleur du seed de l'étape 1 (paramètre du SeedAccent)
const seedColor = computed(() => steps[0].accent)
</script>

<template>
  <section id="how" class="bg-cream" style="padding: 88px 0 96px">
    <div class="max-w-[1200px] mx-auto" style="padding: 0 24px">
      <div style="max-width: 720px">
        <Eyebrow color="var(--oya-green)">Le parcours</Eyebrow>
        <h2
          class="font-display font-medium uppercase text-night"
          style="
            font-size: clamp(28px, 3.2vw, 40px);
            line-height: 1.12;
            letter-spacing: 0.01em;
            margin: 10px 0 0;
          "
        >
          En 6&nbsp;minutes, un diagnostic
          <CircledWord color="var(--oya-coral)">sur-mesure</CircledWord>
        </h2>
        <p
          class="text-ink"
          style="margin-top: 16px; font-size: 16px; line-height: 1.6; max-width: 620px"
        >
          Notre outil analyse votre profil, vos contraintes et vos aspirations pour identifier les
          métiers de la transition alimentaire qui vous correspondent.
        </p>
      </div>

      <div
        class="oya-steps grid"
        style="margin-top: 48px; grid-template-columns: repeat(3, 1fr); gap: 24px; align-items: stretch"
      >
        <Reveal
          v-for="(s, i) in steps"
          :key="i"
          as="article"
          :delay="i * 140"
          :threshold="0.4"
          class="oya-step-card"
          :style="{
            position: 'relative',
            padding: '32px 28px 28px',
            isolation: 'isolate',
            minHeight: '280px',
            display: 'flex',
            flexDirection: 'column',
          }"
          data-oya-card="step"
        >
          <Frame tall fill="#fff" stroke="var(--oya-line)" :stroke-width="1.6" />

          <div
            data-oya-num
            class="font-display font-medium"
            :style="{
              fontSize: '56px',
              color: s.accent,
              lineHeight: '1',
              letterSpacing: '-0.01em',
              marginBottom: '18px',
            }"
          >
            <span class="relative inline-block">
              {{ s.n }}
              <span class="absolute" style="top: -10px; right: -22px">
                <LeafAccent v-if="s.ornament === 'leaf'" :size="20" />
                <SunAccent v-else-if="s.ornament === 'sun'" :size="20" />
                <SeedAccent v-else :size="14" :color="seedColor" />
              </span>
            </span>
          </div>

          <h3
            class="font-display font-medium uppercase text-night"
            style="
              font-size: 20px;
              line-height: 1.18;
              letter-spacing: 0.01em;
              margin: 0 0 10px;
            "
          >
            {{ s.title }}
          </h3>

          <p
            class="text-ink"
            style="font-size: 14.5px; line-height: 1.55; margin: 0 0 18px; flex: 1"
          >
            {{ s.body }}
          </p>

          <div
            class="font-sans font-semibold uppercase"
            :style="{
              fontSize: '11px',
              letterSpacing: '0.08em',
              color: s.accent,
              paddingTop: '14px',
              borderTop: '1px solid var(--oya-line)',
            }"
          >
            {{ s.meta }}
          </div>
        </Reveal>
      </div>
    </div>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .oya-step-card {
    transition:
      transform 240ms ease,
      box-shadow 240ms ease;
  }
  .oya-step-card:hover {
    transform: translateY(-6px);
    box-shadow:
      -4px 0 0 0 var(--oya-orange),
      0 14px 32px -12px rgba(42, 58, 71, 0.22);
  }
}
@media (max-width: 960px) {
  .oya-steps {
    grid-template-columns: 1fr !important;
  }
}
</style>
