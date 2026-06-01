<script setup lang="ts">
/**
 * Navbar E3 — logo + bouton « Sauvegarder et quitter ».
 * Référence : `oya-prototype/project/questionnaire.jsx` `<QNav>`.
 */
defineEmits<{ (e: 'quit'): void }>()
</script>

<template>
  <header class="sticky top-0 z-50 bg-white border-b border-line">
    <div
      class="max-w-[1200px] mx-auto flex items-center justify-between"
      style="padding: 14px 24px"
    >
      <NuxtLink to="/" aria-label="OYA — accueil" class="flex">
        <img src="/assets/logo.png" alt="OYA" class="block" style="height: 32px" />
      </NuxtLink>
      <button
        class="bg-transparent border-none cursor-pointer font-sans font-medium text-muted"
        style="font-size: 13px; padding: 8px 4px"
        @click="$emit('quit')"
      >
        Sauvegarder et quitter
      </button>
    </div>
  </header>
</template>
