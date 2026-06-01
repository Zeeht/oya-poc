<script setup lang="ts">
/**
 * Footer sticky E3 — bouton retour à gauche, CTA primary à droite (« Question
 * suivante » ou « Voir mes résultats » sur la dernière).
 * Référence : `oya-prototype/project/questionnaire.jsx` (footer dans `App`).
 */
defineProps<{
  isAnswered: boolean
  isLast: boolean
  isFirst: boolean
}>()

defineEmits<{
  (e: 'prev'): void
  (e: 'next'): void
}>()
</script>

<template>
  <footer
    class="sticky bottom-0 border-t border-line"
    style="
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(6px);
      padding: 16px 24px;
      z-index: 20;
    "
  >
    <div
      class="max-w-[680px] mx-auto flex items-center justify-between"
      style="gap: 12px"
    >
      <button
        class="bg-transparent border-none cursor-pointer inline-flex items-center font-sans font-medium text-muted"
        style="gap: 8px; font-size: 13px; padding: 10px 4px"
        @click="$emit('prev')"
      >
        <ArrowLeft :size="14" color="var(--oya-text-muted)" />
        {{ isFirst ? 'Retour' : 'Question précédente' }}
      </button>

      <HandButton
        variant="primary"
        size="md"
        :disabled="!isAnswered"
        @click="$emit('next')"
      >
        {{ isLast ? 'Voir mes résultats' : 'Question suivante' }}
        <template v-if="isAnswered" #icon-right>
          <ArrowRight :size="16" color="#fff" />
        </template>
      </HandButton>
    </div>
  </footer>
</template>
