<script setup lang="ts">
/**
 * FinalCTA E1 — section dark + squiggle décoratif + grand titre + CTA primary.
 * Référence : `oya-prototype/project/landing.jsx` `<FinalCTA>`.
 */
defineEmits<{ (e: 'cta'): void }>()
</script>

<template>
  <section
    class="bg-night text-white relative overflow-hidden"
    style="padding: 88px 24px 96px"
  >
    <svg
      viewBox="0 0 240 12"
      width="220"
      height="12"
      aria-hidden="true"
      class="absolute"
      style="top: 64px; left: 10%; opacity: 0.25"
    >
      <path
        d="M4 6 C 60 1, 120 11, 180 5 S 230 8, 236 6"
        stroke="var(--oya-orange)"
        stroke-width="2.4"
        fill="none"
        stroke-linecap="round"
      />
    </svg>

    <div
      class="max-w-[760px] mx-auto flex flex-col items-center text-center"
    >
      <Eyebrow color="var(--oya-lime)">Gratuit · Confidentiel · Immédiat</Eyebrow>
      <h2
        class="font-display font-medium uppercase text-white"
        style="
          font-size: clamp(32px, 4vw, 48px);
          line-height: 1.1;
          letter-spacing: 0.01em;
          margin: 12px 0 0;
          text-wrap: balance;
        "
      >
        Découvrez votre profil <br />
        en <CircledWord color="var(--oya-orange)">6 minutes</CircledWord>
      </h2>

      <p
        style="
          margin-top: 20px;
          font-size: 17px;
          color: rgba(255, 255, 255, 0.78);
          line-height: 1.6;
          max-width: 540px;
        "
      >
        Sans inscription. Sans carte bancaire. Juste votre temps et vos réponses honnêtes.
      </p>

      <div style="margin-top: 32px">
        <HandButton variant="primary" size="lg" @click="$emit('cta')">
          Commencer le diagnostic
          <template #icon-right>
            <ArrowRight :size="16" color="#fff" />
          </template>
        </HandButton>
      </div>

      <div
        style="
          margin-top: 22px;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.55);
          max-width: 480px;
          line-height: 1.55;
        "
      >
        Vos données sont traitées conformément au RGPD. Aucune revente, aucun démarchage.
      </div>
    </div>
  </section>
</template>
