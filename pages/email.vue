<script setup lang="ts">
/**
 * Page E3.5 — Capture email (entre questionnaire et /analyse).
 *
 * W1 a besoin de l'email au moment du submit (création User + envoi du lien
 * double opt-in). On le capture donc une fois les 15 questions répondues,
 * juste avant l'écran d'analyse qui déclenche la soumission réelle.
 * L'email est persisté via `useSubmission` puis consommé par `/analyse`.
 */
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { emailSchema } from '~/services/schemas'

const router = useRouter()
const { email, setEmail } = useSubmission()

const value = ref(email.value)
const error = ref('')

const onSubmit = () => {
  const parsed = emailSchema.safeParse(value.value)
  if (!parsed.success) {
    error.value = 'Merci de saisir une adresse email valide.'
    return
  }
  setEmail(parsed.data)
  router.push('/analyse')
}
</script>

<template>
  <div
    class="min-h-screen flex flex-col items-center justify-center text-center"
    style="background: var(--oya-bg-cream); padding: 64px 24px"
    data-oya-page="email"
  >
    <img src="/assets/logo.png" alt="OYA" class="block" style="height: 44px" />

    <Eyebrow color="var(--oya-orange)" class="mt-7">Dernière étape</Eyebrow>

    <h1
      class="font-display font-medium uppercase text-night"
      style="
        font-size: clamp(26px, 4vw, 40px);
        line-height: 1.12;
        letter-spacing: 0.01em;
        margin: 14px 0 0;
        max-width: 600px;
        text-wrap: balance;
      "
    >
      Où envoyer vos
      <CircledWord color="var(--oya-orange)">résultats</CircledWord> ?
    </h1>

    <p
      class="text-ink"
      style="margin-top: 16px; font-size: 16px; line-height: 1.6; max-width: 520px"
    >
      Vos réponses sont prêtes à être analysées. Indiquez votre email : vous recevrez un lien
      de confirmation, puis vos 3 métiers personnalisés.
    </p>

    <form
      novalidate
      class="w-full"
      style="max-width: 460px; margin-top: 28px; text-align: left"
      @submit.prevent="onSubmit"
    >
      <label
        for="email-input"
        class="block font-sans font-semibold uppercase text-night"
        style="font-size: 12px; letter-spacing: 0.06em; margin-bottom: 8px"
      >
        Adresse email
      </label>
      <input
        id="email-input"
        v-model="value"
        type="email"
        required
        placeholder="votre@email.fr"
        :aria-invalid="!!error"
        :aria-describedby="error ? 'email-error' : undefined"
        :style="{
          width: '100%',
          padding: '14px 15px',
          fontFamily: 'var(--font-sans)',
          fontSize: '15px',
          border: `1.5px solid ${error ? 'var(--oya-coral)' : 'var(--oya-line-dark)'}`,
          borderRadius: 'var(--radius-lg)',
          outline: 'none',
          background: '#fff',
          color: 'var(--oya-night)',
          transition: 'border-color 180ms',
        }"
        @input="error = ''"
      />
      <div
        v-if="error"
        id="email-error"
        role="alert"
        style="margin-top: 8px; font-size: 12.5px; color: var(--oya-coral); font-weight: 500"
      >
        {{ error }}
      </div>

      <div class="flex justify-center" style="margin-top: 24px">
        <HandButton variant="primary" type="submit">
          Voir mon diagnostic
          <template #icon-right>
            <ArrowRight :size="14" color="#fff" />
          </template>
        </HandButton>
      </div>

      <p
        class="text-muted"
        style="margin-top: 18px; font-size: 12.5px; line-height: 1.6; font-style: italic; text-align: center"
      >
        Pas de spam, pas de revente. Conservation 12 mois, suppression sur simple demande.
      </p>
    </form>
  </div>
</template>
