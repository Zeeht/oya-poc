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

const submittedEmail = ref('')
const error = ref('')

const onSubmit = (email: string) => {
  if (!email) {
    error.value = 'Merci de saisir une adresse email valide.'
    return
  }
  error.value = ''
  submittedEmail.value = email
  // POC : on ne push pas vers n8n ici — WF2 a déjà traité l'email dans le
  // parcours nominal. Cette zone est un fallback UX si l'utilisateur arrive
  // directement sur la page résultats sans le lien email.
}
</script>

<template>
  <section
    class="bg-white border-t border-b border-line"
    style="padding: 72px 24px"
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
