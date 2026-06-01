<script setup lang="ts">
/**
 * Sous-composant : état de succès après soumission email.
 */
defineProps<{ email: string }>()
</script>

<template>
  <div
    role="status"
    class="flex items-start text-left"
    style="
      margin-top: 28px;
      padding: 22px 24px;
      background: rgba(172, 203, 65, 0.14);
      border: 1.5px solid var(--oya-lime);
      border-radius: 12px;
      gap: 14px;
      animation: oyaFadeUp 360ms var(--ease-out) both;
    "
  >
    <span
      class="grid place-items-center"
      style="
        flex-shrink: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: var(--oya-lime);
        color: #fff;
      "
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
    <div>
      <div
        class="font-display font-medium uppercase text-night"
        style="font-size: 16px; margin-bottom: 4px"
      >
        C'est noté
      </div>
      <p class="text-ink" style="margin: 0; font-size: 14px; line-height: 1.55">
        Un email arrive à <b>{{ email }}</b> dans quelques instants avec vos résultats au format
        PDF.
      </p>
    </div>
  </div>
</template>
