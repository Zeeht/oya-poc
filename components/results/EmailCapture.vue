<script setup lang="ts">
/**
 * Bloc capture email E5 — orchestrateur. Délègue le rendu form/success à
 * `<EmailCaptureForm>` et `<EmailCaptureSuccess>` pour rester < 200 lignes.
 *
 * Référence : `oya-prototype/project/results.jsx` `<EmailCapture>`.
 */
import { ref } from 'vue'
import EmailCaptureForm from './EmailCaptureForm.vue'
import EmailCaptureSuccess from './EmailCaptureSuccess.vue'
import { sendResultsByEmail } from '~/services/n8n'

const props = defineProps<{
  /** Token de la session courante (présent si on vient du lien email). */
  token?: string
}>()

const submittedEmail = ref('')
const error = ref('')
const sending = ref(false)

const onSubmit = async (email: string) => {
  if (!email) {
    error.value = 'Merci de saisir une adresse email valide.'
    return
  }
  error.value = ''

  // Sans token (mode démo, arrivée directe sans lien email) : on ne peut pas
  // relier l'envoi à un diagnostic → confirmation visuelle sans appel réseau.
  if (!props.token) {
    submittedEmail.value = email
    return
  }

  sending.value = true
  const res = await sendResultsByEmail(props.token, email)
  sending.value = false

  if (res.ok) {
    submittedEmail.value = email
  } else {
    error.value =
      res.status === 0
        ? 'Connexion impossible. Réessayez dans un instant.'
        : "L'envoi a échoué. Vérifiez l'adresse et réessayez."
  }
}
</script>

<template>
  <section
    class="bg-white border-t border-b border-line"
    style="padding: 52px 24px"
  >
    <div class="max-w-[560px] mx-auto text-center">
      <Eyebrow color="var(--oya-green)">Vos résultats, gardés au chaud</Eyebrow>
      <h2
        class="font-display font-medium uppercase text-night"
        style="
          font-size: clamp(26px, 3vw, 34px);
          line-height: 1.18;
          letter-spacing: 0.01em;
          margin: 10px 0 0;
          text-wrap: balance;
        "
      >
        Recevez vos résultats par email
      </h2>
      <p
        class="text-muted"
        style="
          margin-top: 14px;
          font-size: 15px;
          line-height: 1.65;
          text-wrap: pretty;
        "
      >
        Vos résultats seront disponibles 48 h sur cette page. Pour les conserver et recevoir des
        ressources complémentaires, entrez votre adresse email.
      </p>

      <EmailCaptureForm
        v-if="!submittedEmail"
        :error="error"
        @submit="onSubmit"
        @clear-error="error = ''"
      />

      <EmailCaptureSuccess v-else :email="submittedEmail" />
    </div>
  </section>
</template>
