<script setup lang="ts">
/**
 * ForWho E1 — 3 cards profils sur fond bg-soft, borderLeft accent.
 * Référence : `oya-prototype/project/landing.jsx` `<ForWho>`.
 */
const profiles = [
  {
    title: 'En reconversion active',
    body: "Vous cherchez un nouveau cap et voulez explorer les métiers de l'alimentation durable sans point de départ évident.",
    accent: 'var(--oya-green)',
  },
  {
    title: 'En quête de sens',
    body: "Votre poste actuel ne vous nourrit plus. Vous voulez contribuer à quelque chose de concret — la transition alimentaire vous attire.",
    accent: 'var(--oya-coral)',
  },
  {
    title: 'En démarche Pôle Emploi',
    body: "Vous êtes accompagné par un conseiller et cherchez des pistes de reconversion validées par de vrais débouchés terrain.",
    accent: 'var(--oya-orange)',
  },
] as const
</script>

<template>
  <section
    id="for-who"
    class="bg-white border-t border-line"
    style="padding: 88px 0 96px"
  >
    <div class="max-w-[1200px] mx-auto" style="padding: 0 24px">
      <div style="max-width: 720px">
        <Eyebrow color="var(--oya-coral)">Les profils</Eyebrow>
        <h2
          class="font-display font-medium uppercase text-night"
          style="
            font-size: clamp(28px, 3.2vw, 40px);
            line-height: 1.12;
            letter-spacing: 0.01em;
            margin: 10px 0 0;
          "
        >
          Fait pour vous <CircledWord color="var(--oya-green)">si…</CircledWord>
        </h2>
        <p
          class="text-ink"
          style="margin-top: 16px; font-size: 16px; line-height: 1.6; max-width: 620px"
        >
          OYA accompagne les personnes en reconversion qui veulent donner un sens concret à leur
          carrière.
        </p>
      </div>

      <div
        class="oya-profiles grid"
        style="margin-top: 48px; grid-template-columns: repeat(3, 1fr); gap: 24px"
      >
        <Reveal
          v-for="(p, i) in profiles"
          :key="i"
          as="article"
          :delay="i * 140"
          :threshold="0.4"
          class="oya-profile-card"
          :style="{
            padding: '28px 28px 28px 30px',
            borderLeft: `3px solid ${p.accent}`,
            background: 'var(--oya-bg-soft)',
            borderRadius: '0 8px 8px 0',
            display: 'flex',
            flexDirection: 'column',
          }"
          data-oya-card="profile"
        >
          <div
            class="font-sans font-semibold uppercase inline-flex items-center"
            :style="{
              fontSize: '11px',
              letterSpacing: '0.08em',
              color: p.accent,
              marginBottom: '8px',
              gap: '8px',
            }"
          >
            <ArrowRight :size="14" :color="p.accent" /> Profil
          </div>
          <h3
            class="font-display font-medium uppercase text-night"
            style="
              font-size: 20px;
              line-height: 1.18;
              letter-spacing: 0.01em;
              margin: 0 0 12px;
            "
          >
            {{ p.title }}
          </h3>
          <p class="text-ink" style="font-size: 14.5px; line-height: 1.6; margin: 0">
            {{ p.body }}
          </p>
        </Reveal>
      </div>
    </div>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .oya-profile-card {
    transition:
      transform 240ms ease,
      box-shadow 240ms ease;
  }
  .oya-profile-card:hover {
    transform: translateY(-6px);
    box-shadow:
      -4px 0 0 0 var(--oya-orange),
      0 14px 32px -12px rgba(42, 58, 71, 0.22);
  }
}
@media (max-width: 960px) {
  .oya-profiles {
    grid-template-columns: 1fr !important;
  }
}
</style>
