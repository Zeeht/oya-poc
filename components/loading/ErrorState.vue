<script setup lang="ts">
/**
 * État d'erreur E4 — visible si le scoring n8n échoue.
 * Référence : `oya-prototype/project/loading.jsx` (bloc `error`).
 */
defineEmits<{ (e: 'retry'): void }>()
</script>

<template>
  <div style="max-width: 460px; margin: 60px auto 0">
    <div
      class="inline-flex items-center justify-center"
      style="
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: rgba(244, 111, 76, 0.12);
        color: var(--oya-coral);
        margin-bottom: 18px;
      "
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M12 3l10 18H2L12 3z" />
        <path d="M12 10v5" />
        <path d="M12 18v.01" />
      </svg>
    </div>
    <h2
      class="font-display font-medium uppercase text-night"
      style="
        font-size: 24px;
        line-height: 1.18;
        letter-spacing: 0.01em;
        margin: 0 0 12px;
      "
    >
      Une erreur est survenue
    </h2>
    <p class="text-ink" style="font-size: 14px; line-height: 1.6; margin: 0">
      Vos réponses sont sauvegardées. Vous pouvez réessayer dans un instant.
    </p>
    <div
      class="flex flex-wrap justify-center"
      style="margin-top: 22px; gap: 12px"
    >
      <HandButton variant="primary" @click="$emit('retry')">Réessayer</HandButton>
      <a
        href="mailto:ch.hathat@gmail.com"
        class="font-sans font-medium self-center no-underline"
        style="
          font-size: 14px;
          color: var(--oya-green);
          text-decoration: underline;
          text-underline-offset: 4px;
        "
      >
        Contacter le support
      </a>
    </div>
  </div>
</template>
