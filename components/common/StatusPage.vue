<script setup lang="ts">
/**
 * Page d'état générique réutilisable pour merci / lien-invalide / lien-expire.
 * Composition simple : logo, eyebrow, titre, body, CTAs.
 */
defineProps<{
  /** Couleur de l'eyebrow (lime succès, coral erreur, orange warning) */
  eyebrowColor: string
  eyebrowLabel: string
  title: string
  body: string
  /** Couleur de l'accent CircledWord du titre — facultatif */
  accentColor?: string
  /** Mot du titre à entourer — facultatif */
  accentWord?: string
}>()
</script>

<template>
  <div
    class="min-h-screen flex flex-col items-center justify-center text-center"
    style="background: var(--oya-bg-cream); padding: 64px 24px"
  >
    <img src="/assets/logo.png" alt="OYA" class="block" style="height: 44px" />

    <Eyebrow :color="eyebrowColor" class="mt-7">{{ eyebrowLabel }}</Eyebrow>

    <h1
      class="font-display font-medium uppercase text-night"
      style="
        font-size: clamp(28px, 4vw, 44px);
        line-height: 1.12;
        letter-spacing: 0.01em;
        margin: 14px 0 0;
        max-width: 640px;
        text-wrap: balance;
      "
    >
      <slot name="title">
        {{ title }}
      </slot>
    </h1>

    <p
      class="text-ink"
      style="
        margin-top: 18px;
        font-size: 16px;
        line-height: 1.6;
        max-width: 540px;
        text-wrap: pretty;
      "
    >
      {{ body }}
    </p>

    <div class="flex flex-wrap items-center justify-center" style="margin-top: 32px; gap: 12px">
      <slot name="actions" />
    </div>
  </div>
</template>
