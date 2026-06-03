<script setup lang="ts">
/**
 * Modal « Parler à un conseiller » — lead ACTIF (la personne demande à être
 * recontactée). Capture nom + email (requis) + téléphone (optionnel) + message,
 * avec un consentement RGPD explicite obligatoire. Envoie via `submitLead`.
 * MAJ 03/06 : email obligatoire (rattachement RGPD du lead côté n8n W9). V0.6.
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { submitLead } from '~/services/n8n'

const props = defineProps<{
  /** Contexte transmis au lead (ex. métier d'origine du clic). */
  context?: string
}>()

const emit = defineEmits<{ (e: 'close'): void }>()

const nom = ref('')
const email = ref('')
const telephone = ref('')
const message = ref('')
const consent = ref(false)

const error = ref('')
const sending = ref(false)
const submitted = ref(false)

// Bouton actif seulement si le lead est exploitable et consenti.
// MAJ 03/06 : email obligatoire (le téléphone est un complément facultatif).
const canSubmit = computed(
  () => nom.value.trim() !== '' && email.value.trim() !== '' && consent.value,
)

const onSubmit = async () => {
  if (!canSubmit.value) {
    error.value = 'Indiquez votre nom, votre email, et acceptez d’être recontacté·e.'
    return
  }
  error.value = ''
  sending.value = true
  // On concatène le message libre et le contexte (ex. métier d'origine).
  const fullMessage = [message.value.trim(), props.context].filter(Boolean).join(' — ')
  const res = await submitLead({
    kind: 'advisor',
    nom: nom.value.trim(),
    email: email.value.trim(),
    telephone: telephone.value.trim() || undefined,
    message: fullMessage || undefined,
    consent: true,
  })
  sending.value = false
  if (res.ok) {
    submitted.value = true
  } else {
    error.value =
      res.status === 0
        ? 'Connexion impossible. Réessayez dans un instant.'
        : "L'envoi a échoué. Vérifiez vos informations et réessayez."
  }
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

const inputStyle =
  'width:100%;margin-top:6px;padding:11px 13px;border:1px solid var(--oya-line);border-radius:10px;font-size:15px;background:#fff;'
</script>

<template>
  <div
    role="dialog"
    aria-modal="true"
    class="fixed inset-0 grid place-items-center"
    style="background: rgba(42, 58, 71, 0.55); padding: 24px; z-index: 200; overflow-y: auto"
    @click.self="emit('close')"
  >
    <div
      class="bg-cream relative"
      style="
        max-width: 480px;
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
        style="top: 14px; right: 16px; background: none; border: none; cursor: pointer; font-size: 22px; line-height: 1; opacity: 0.55"
        @click="emit('close')"
      >
        ×
      </button>

      <div v-if="!submitted">
        <h3
          class="font-display font-medium uppercase text-night text-center"
          style="font-size: clamp(20px, 2.4vw, 24px); line-height: 1.25; margin: 0"
        >
          Être recontacté·e
        </h3>
        <p class="text-muted text-center" style="margin-top: 10px; font-size: 14px; line-height: 1.55">
          Un conseiller vous rappelle pour affiner vos pistes. Votre email permet d’être
          recontacté·e (le téléphone est facultatif).
        </p>

        <form style="margin-top: 20px; text-align: left" @submit.prevent="onSubmit">
          <label class="font-sans text-night" style="font-size: 13px; font-weight: 600">
            Nom *
            <input v-model="nom" type="text" :style="inputStyle" autocomplete="name" />
          </label>
          <label class="font-sans text-night" style="display: block; margin-top: 14px; font-size: 13px; font-weight: 600">
            Email *
            <input v-model="email" type="email" :style="inputStyle" autocomplete="email" placeholder="vous@exemple.fr" />
          </label>
          <label class="font-sans text-night" style="display: block; margin-top: 14px; font-size: 13px; font-weight: 600">
            Téléphone (optionnel)
            <input v-model="telephone" type="tel" :style="inputStyle" autocomplete="tel" placeholder="06 12 34 56 78" />
          </label>
          <label class="font-sans text-night" style="display: block; margin-top: 14px; font-size: 13px; font-weight: 600">
            Votre message (optionnel)
            <textarea v-model="message" rows="3" :style="inputStyle" style="resize: vertical"></textarea>
          </label>

          <label
            class="font-sans text-night"
            style="display: flex; gap: 10px; align-items: flex-start; margin-top: 18px; font-size: 13px; line-height: 1.5"
          >
            <input v-model="consent" type="checkbox" style="margin-top: 3px" />
            <span>
              J'accepte d'être recontacté·e par OYA au sujet de mon orientation. Mes données sont
              conservées 12 mois maximum et je peux demander leur suppression à tout moment.
            </span>
          </label>

          <p v-if="error" class="text-coral" style="margin-top: 12px; font-size: 13px">{{ error }}</p>

          <div style="margin-top: 20px; text-align: center">
            <HandButton variant="dark" size="md" type="submit" :disabled="!canSubmit || sending">
              {{ sending ? 'Envoi…' : 'Envoyer ma demande' }}
            </HandButton>
          </div>
        </form>
      </div>

      <div v-else class="text-center">
        <h3
          class="font-display font-medium uppercase text-night"
          style="font-size: clamp(20px, 2.4vw, 24px); line-height: 1.25; margin: 0"
        >
          C'est noté, merci.
        </h3>
        <p class="text-muted" style="margin-top: 12px; font-size: 15px; line-height: 1.6">
          Un conseiller vous recontacte très vite.
        </p>
        <div class="inline-flex" style="margin-top: 22px">
          <HandButton variant="dark" size="md" @click="emit('close')">Fermer</HandButton>
        </div>
      </div>
    </div>
  </div>
</template>
