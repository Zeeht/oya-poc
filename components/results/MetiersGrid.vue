<script setup lang="ts">
/** Grid de 3 MetierCards E5. Mobile : 1 col, desktop : 3 col. */
import type { MetierResult } from '~/types'
import MetierCard from './MetierCard.vue'

defineProps<{
  metiers: readonly MetierResult[]
}>()
</script>

<template>
  <section class="bg-cream" style="padding: 56px 24px">
    <div class="max-w-[1200px] mx-auto">
      <div class="oya-cards-grid grid items-stretch" style="gap: 24px">
        <MetierCard v-for="m in metiers" :key="m.rank" :m="m" />
      </div>
    </div>
  </section>
</template>

<style scoped>
@media (min-width: 920px) {
  .oya-cards-grid {
    grid-template-columns: repeat(3, 1fr) !important;
  }
}
</style>
