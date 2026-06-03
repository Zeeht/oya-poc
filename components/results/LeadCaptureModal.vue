<script setup lang="ts">
/**
 * Modal léger de capture email pour un lead (CTA conseiller, anti-abandon…).
 * Réutilise `<EmailCaptureForm>` pour l'input + la validation, et `submitLead`
 * pour l'envoi. Dismissable (croix, clic hors carte, Échap). V0.5.
 */
import { ref, onMounted, onBeforeUnmount } from 'vue'
import EmailCaptureForm from './EmailCaptureForm.vue'
import { submitLead } from '~/services/n8n'
import type { LeadKind } from '~/services/schemas'

const props = defineProps<{
  kind: LeadKind
  title: string
  description: string
  /** Contexte libre transmis au lead (ex. métier d'origine du clic). */
  context?: string
}>()

const emit = defineEmits<{ (e: 'close'): void }>()

const error = ref('')
const sending = ref(false)
const submitted = ref(false)

const onSubmit = async (email: string) => {
  if (!email) {
    error.value = 'Merci de saisir une adresse email valide.'
    return
  }
  error.value = ''
  sending.value = true
  const res = await submitLead({ kind: props.kind, email, context: props.context })
  sending.value = false
  if (res.ok) {
    submitted.value = true
  } else {
    error.value =
      res.status === 0
        ? 'Connexion impossible. Réessayez dans un instant.'
        : "L'envoi a échoué. Vérifiez l'adresse et réessayez."
  }
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div
    role="dialog"
    aria-modal="true"
    class="fixed inset-0 grid place-items-center"
    style="background: rgba(42, 58, 71, 0.55); padding: 24px; z-index: 200"
    @click.self="emit('close')"
  >
    <div
      class="bg-cream relative"
      style="
        max-width: 460px;
        width: 100%;
        border-radius: 18px;
        padding: 40px 32px 32px;
        box-shadow: 0 24px 60px rgba(42, 58, 71, 0.25);
        animation: oyaFadeIn 220ms var(--ease-out);
      "
    >
      <button
        type="button"
        aria-label="Fermer"
        class="absolute text-night"
        style="
          top: 14px;
          right: 16px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 22px;
          line-height: 1;
          opacity: 0.55;
        "
        @click="emit('close')"
      >
        ×
      </button>

      <div v-if="!submitted" class="text-center">
        <h3
          class="font-display font-medium uppercase text-night"
          style="font-size: clamp(20px, 2.4vw, 24px); line-height: 1.25; margin: 0"
        >
          {{ title }}
        </h3>
        <p
          class="text-muted"
          style="margin-top: 12px; font-size: 15px; line-height: 1.6; text-wrap: pretty"
        >
          {{ description }}
        </p>
        <EmailCaptureForm :error="error" @submit="onSubmit" @clear-error="error = ''" />
        <p v-if="sending" class="text-muted" style="margin-top: 12px; font-size: 13px">
          Envoi en cours…
        </p>
      </div>

      <div v-else class="text-center">
        <h3
          class="font-display font-medium uppercase text-night"
          style="font-size: clamp(20px, 2.4vw, 24px); line-height: 1.25; margin: 0"
        >
          C'est noté, merci.
        </h3>
        <p
          class="text-muted"
          style="margin-top: 12px; font-size: 15px; line-height: 1.6; text-wrap: pretty"
        >
          Nous revenons vers vous très vite par email.
        </p>
        <div class="inline-flex" style="margin-top: 22px">
          <HandButton variant="dark" size="md" @click="emit('close')">Fermer</HandButton>
        </div>
      </div>
    </div>
  </div>
</template>
