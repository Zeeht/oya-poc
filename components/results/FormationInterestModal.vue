<script setup lang="ts">
/**
 * Modal « Je suis intéressé·e par cette formation » — lead ACTIF `formations`.
 * Capture email (requis, c'est l'adresse d'envoi) + nom optionnel, avec
 * consentement RGPD obligatoire. Déclenche côté n8n l'envoi d'un mail d'info
 * sur la formation (programme, dates, villes — mock pour le POC). V0.5.
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { submitLead } from '~/services/n8n'

const props = defineProps<{ formationNom: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const nom = ref('')
const email = ref('')
const consent = ref(false)

const error = ref('')
const sending = ref(false)
const submitted = ref(false)

const canSubmit = computed(() => email.value.trim() !== '' && consent.value)

const onSubmit = async () => {
  if (!canSubmit.value) {
    error.value = 'Indiquez votre email et acceptez de recevoir les informations.'
    return
  }
  error.value = ''
  sending.value = true
  const res = await submitLead({
    kind: 'formations',
    formationNom: props.formationNom,
    email: email.value.trim(),
    nom: nom.value.trim() || undefined,
    consent: true,
  })
  sending.value = false
  if (res.ok) {
    submitted.value = true
  } else {
    error.value =
      res.status === 0
        ? 'Connexion impossible. Réessayez dans un instant.'
        : "L'envoi a échoué. Vérifiez votre email et réessayez."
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
      style="max-width: 460px; width: 100%; border-radius: 18px; padding: 40px 32px 32px; box-shadow: 0 24px 60px rgba(42, 58, 71, 0.25); animation: oyaFadeIn 220ms var(--ease-out)"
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
          Recevoir les infos
        </h3>
        <p class="text-muted text-center" style="margin-top: 10px; font-size: 14px; line-height: 1.55">
          Programme, dates et villes de la formation
          <strong class="text-night">« {{ formationNom }} »</strong> par email.
        </p>

        <form style="margin-top: 20px; text-align: left" @submit.prevent="onSubmit">
          <label class="font-sans text-night" style="font-size: 13px; font-weight: 600">
            Email *
            <input v-model="email" type="email" :style="inputStyle" autocomplete="email" placeholder="vous@exemple.fr" />
          </label>
          <label class="font-sans text-night" style="display: block; margin-top: 14px; font-size: 13px; font-weight: 600">
            Nom (optionnel)
            <input v-model="nom" type="text" :style="inputStyle" autocomplete="name" />
          </label>

          <label
            class="font-sans text-night"
            style="display: flex; gap: 10px; align-items: flex-start; margin-top: 18px; font-size: 13px; line-height: 1.5"
          >
            <input v-model="consent" type="checkbox" style="margin-top: 3px" />
            <span>
              J'accepte de recevoir par email les informations de cette formation. Mes données sont
              conservées 12 mois maximum et je peux demander leur suppression à tout moment.
            </span>
          </label>

          <p v-if="error" class="text-coral" style="margin-top: 12px; font-size: 13px">{{ error }}</p>

          <div style="margin-top: 20px; text-align: center">
            <HandButton variant="dark" size="md" type="submit" :disabled="!canSubmit || sending">
              {{ sending ? 'Envoi…' : 'Recevoir le programme' }}
            </HandButton>
          </div>
        </form>
      </div>

      <div v-else class="text-center">
        <h3
          class="font-display font-medium uppercase text-night"
          style="font-size: clamp(20px, 2.4vw, 24px); line-height: 1.25; margin: 0"
        >
          C'est envoyé !
        </h3>
        <p class="text-muted" style="margin-top: 12px; font-size: 15px; line-height: 1.6">
          Un email avec le programme de « {{ formationNom }} » vient de partir vers
          <strong class="text-night">{{ email }}</strong>.
        </p>
        <div class="inline-flex" style="margin-top: 22px">
          <HandButton variant="dark" size="md" @click="emit('close')">Fermer</HandButton>
        </div>
      </div>
    </div>
  </div>
</template>
