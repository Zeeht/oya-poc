<script setup lang="ts">
/**
 * Navbar E3 — logo seul (retour accueil).
 * Référence : `oya-prototype/project/questionnaire.jsx` `<QNav>`.
 * Note : le bouton « Sauvegarder et quitter » a été retiré (11/06) — la
 * persistance des réponses est automatique via `useAnswers`, le bouton
 * promettait une action qu'il n'accomplissait pas.
 */
</script>

<template>
  <header class="sticky top-0 z-50 bg-white border-b border-line">
    <div
      class="max-w-[1200px] mx-auto flex items-center"
      style="padding: 14px 24px"
    >
      <NuxtLink to="/" aria-label="OYA — accueil" class="flex">
        <img src="/assets/logo.png" alt="OYA" class="block" style="height: 32px" />
      </NuxtLink>
    </div>
  </header>
</template>
