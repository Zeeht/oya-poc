<script setup lang="ts">
/**
 * Overlay narratif qui apparaît entre les questions (Q2/Q5/Q8 dans le bundle)
 * et avant le passage en E4. Émet `done` après 3.9s (temps de lecture) pour
 * que le parent avance la machine d'état.
 * Référence : `oya-prototype/project/questionnaire.jsx` `<TransitionOverlay>`.
 */
import { onMounted, onBeforeUnmount } from 'vue'

defineProps<{ message: string }>()
const emit = defineEmits<{ (e: 'done'): void }>()

let timer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  timer = setTimeout(() => emit('done'), 3900)
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

// V0.4 — Permet de zapper l'attente de lecture (3.9s) sans casser le timer
// par défaut : on l'annule pour éviter un double `done`.
const skip = (): void => {
  if (timer) clearTimeout(timer)
  emit('done')
}
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    class="fixed inset-0 grid place-items-center"
    style="
      background: rgba(255, 252, 246, 0.92);
      backdrop-filter: blur(4px);
      padding: 24px;
      z-index: 100;
      animation: oyaFadeIn 280ms var(--ease-out);
    "
  >
    <div style="max-width: 480px; text-align: center">
      <div class="inline-flex" style="margin-bottom: 18px">
        <LeafAccent :size="36" />
      </div>
      <p
        class="font-display font-medium uppercase text-night"
        style="
          font-size: clamp(20px, 3vw, 26px);
          line-height: 1.25;
          letter-spacing: 0.01em;
          margin: 0;
          text-wrap: pretty;
        "
      >
        {{ message }}
      </p>
      <Squiggle color="var(--oya-orange)" :width="140" />
      <div style="margin-top: 18px">
        <button
          type="button"
          class="font-sans text-night"
          style="
            background: none;
            border: none;
            cursor: pointer;
            font-size: 14px;
            opacity: 0.6;
            text-decoration: underline;
            text-underline-offset: 3px;
          "
          @click="skip"
        >
          Continuer
        </button>
      </div>
    </div>
  </div>
</template>
