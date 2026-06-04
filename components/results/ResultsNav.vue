<script setup lang="ts">
/**
 * Navbar E5 — logo + bouton « Refaire le diagnostic » (clear localStorage).
 * Référence : `oya-prototype/project/results.jsx` `<ResultsNav>`.
 */
import { useRouter } from 'vue-router'
import { useAnswers } from '~/composables/useAnswers'

const router = useRouter()
const { clearAll } = useAnswers()

const onRetake = () => {
  if (
    typeof window !== 'undefined' &&
    window.confirm('Refaire le diagnostic ? Vos réponses actuelles seront effacées.')
  ) {
    clearAll()
    router.push('/questionnaire')
  }
}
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
      <nav class="flex items-center" style="gap: 18px" aria-label="Navigation résultats">
        <NuxtLink
          to="/formations"
          class="font-sans font-medium text-muted"
          style="
            font-size: 13px;
            padding: 8px 4px;
            text-decoration: underline;
            text-underline-offset: 4px;
          "
        >
          Les formations
        </NuxtLink>
        <button
          class="bg-transparent border-none cursor-pointer font-sans font-medium text-muted"
          style="
            font-size: 13px;
            padding: 8px 4px;
            text-decoration: underline;
            text-underline-offset: 4px;
          "
          @click="onRetake"
        >
          Refaire le diagnostic
        </button>
      </nav>
    </div>
  </header>
</template>
