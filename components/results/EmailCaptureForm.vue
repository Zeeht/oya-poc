<script setup lang="ts">
/**
 * Sous-composant : formulaire de capture email + checkbox opt-in.
 * Émet `submit(email)` quand le user soumet une adresse valide.
 * Validation visuelle gérée par le parent (champ `error`).
 */
import { ref } from 'vue'
import { emailSchema } from '~/services/schemas'

defineProps<{
  /** Message d'erreur affiché sous l'input. Vide = pas d'erreur. */
  error: string
}>()

const emit = defineEmits<{
  (e: 'submit', email: string): void
  (e: 'clear-error'): void
}>()

const email = ref('')
const optin = ref(false)

const onSubmit = () => {
  const parsed = emailSchema.safeParse(email.value)
  if (!parsed.success) {
    emit('submit', '') // déclenche l'erreur côté parent
    return
  }
  emit('submit', parsed.data)
}
</script>

<template>
  <form
    novalidate
    style="margin-top: 28px; text-align: left"
    @submit.prevent="onSubmit"
  >
    <label
      for="email-input"
      class="block font-sans font-semibold uppercase text-night"
      style="font-size: 12px; letter-spacing: 0.06em; margin-bottom: 8px"
    >
      Adresse email
    </label>
    <div class="flex flex-wrap" style="gap: 10px">
      <input
        id="email-input"
        v-model="email"
        type="email"
        required
        placeholder="votre@email.fr"
        :aria-invalid="!!error"
        :aria-describedby="error ? 'email-error' : undefined"
        :style="{
          flex: '1 1 240px',
          minWidth: 0,
          padding: '13px 14px',
          fontFamily: 'var(--font-sans)',
          fontSize: '14px',
          border: `1.5px solid ${
            error ? 'var(--oya-coral)' : 'var(--oya-line-dark)'
          }`,
          borderRadius: 'var(--radius-lg)',
          outline: 'none',
          background: '#fff',
          color: 'var(--oya-night)',
          transition: 'border-color 180ms',
        }"
        @input="$emit('clear-error')"
      />
      <button
        type="submit"
        class="font-sans font-semibold inline-flex items-center"
        style="
          background: var(--oya-orange);
          color: #fff;
          border: none;
          border-radius: var(--radius-lg);
          padding: 13px 22px;
          cursor: pointer;
          font-size: 14px;
          gap: 10px;
          box-shadow: 0 4px 12px -4px rgba(246, 162, 14, 0.55);
        "
      >
        Recevoir mes résultats
        <ArrowRight :size="14" color="#fff" />
      </button>
    </div>
    <div
      v-if="error"
      id="email-error"
      role="alert"
      style="
        margin-top: 8px;
        font-size: 12.5px;
        color: var(--oya-coral);
        font-weight: 500;
      "
    >
      {{ error }}
    </div>

    <label
      class="flex items-start cursor-pointer text-ink"
      style="margin-top: 16px; gap: 10px; font-size: 13px; line-height: 1.5"
    >
      <input
        v-model="optin"
        type="checkbox"
        style="
          margin-top: 3px;
          width: 16px;
          height: 16px;
          cursor: pointer;
          accent-color: var(--oya-green);
        "
      />
      <span>
        Je souhaite être informé·e des formations et actualités OYA
        <span class="text-muted">(optionnel)</span>
      </span>
    </label>

    <p
      class="text-muted"
      style="
        margin-top: 16px;
        font-size: 12.5px;
        line-height: 1.6;
        font-style: italic;
      "
    >
      Pas de spam. Pas de revente. Un email avec vos résultats, c'est tout. Vous pourrez vous
      désabonner à tout moment.
    </p>
  </form>
</template>
