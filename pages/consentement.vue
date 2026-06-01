<script setup lang="ts">
/**
 * Page E2 — Consentement RGPD. Préambule, 2 blocs info (collecte / never),
 * 3 cases à cocher (2 obligatoires + 1 optionnelle), CTA continuer.
 * Référence : `oya-prototype/project/consent.jsx`.
 */
import { useRouter } from 'vue-router'
import ConsentNav from '~/components/consent/ConsentNav.vue'
import ProgressRail from '~/components/consent/ProgressRail.vue'
import InfoCollected from '~/components/consent/InfoCollected.vue'
import InfoNeverDone from '~/components/consent/InfoNeverDone.vue'
import HandCheckbox from '~/components/consent/HandCheckbox.vue'
import { useConsent } from '~/composables/useConsent'

const router = useRouter()
const { c1, c2, c3, ready } = useConsent()

const onContinue = () => {
  if (!ready.value) return
  router.push('/questionnaire')
}
</script>

<template>
  <div class="bg-white min-h-screen flex flex-col" data-oya-page="consent">
    <ConsentNav />

    <!-- Top utility row : back link + progress -->
    <div
      class="max-w-[880px] mx-auto w-full flex flex-col"
      style="padding: 20px 24px 0; gap: 18px"
    >
      <NuxtLink
        to="/"
        class="inline-flex items-center font-sans no-underline"
        style="font-size: 13px; font-weight: 500; color: var(--oya-text-muted); gap: 8px; align-self: flex-start"
      >
        <ArrowLeft :size="14" color="var(--oya-text-muted)" /> Retour à l'accueil
      </NuxtLink>

      <ProgressRail :value="0.001" label="Avant de commencer" :total="13" />
    </div>

    <main class="max-w-[640px] mx-auto w-full" style="padding: 32px 24px 56px">
      <div class="text-center" style="margin-bottom: 28px">
        <img src="/assets/logo.png" alt="OYA" class="block mx-auto" style="height: 44px" />
      </div>

      <Eyebrow color="var(--oya-coral)">Confidentialité</Eyebrow>
      <h1
        class="font-display font-medium uppercase text-night"
        style="
          font-size: clamp(26px, 3.4vw, 36px);
          line-height: 1.12;
          letter-spacing: 0.01em;
          margin: 10px 0 0;
          text-wrap: pretty;
        "
      >
        Avant de commencer, quelques mots sur
        <CircledWord color="var(--oya-green)">vos données</CircledWord>
      </h1>

      <p class="text-ink" style="margin-top: 18px; font-size: 16px; line-height: 1.6">
        Ce diagnostic est <b>100&nbsp;% gratuit</b>. En échange, nous vous demandons quelques
        minutes de votre temps — et votre accord sur la façon dont nous utilisons vos réponses.
      </p>

      <div
        class="oya-info-grid grid"
        style="margin-top: 32px; grid-template-columns: 1fr 1fr; gap: 20px"
      >
        <InfoCollected />
        <InfoNeverDone />
      </div>

      <div
        role="group"
        aria-labelledby="accords-label"
        class="flex flex-col"
        style="margin-top: 36px; gap: 12px"
      >
        <div
          id="accords-label"
          class="font-sans font-semibold uppercase text-night"
          style="font-size: 11px; letter-spacing: 0.08em; margin-bottom: 6px"
        >
          Vos accords
        </div>

        <HandCheckbox id="c1" v-model="c1" required>
          J'accepte que mes réponses soient utilisées pour générer mes recommandations
          personnalisées.
        </HandCheckbox>

        <HandCheckbox id="c2" v-model="c2" required>
          J'accepte la
          <a
            href="#"
            style="color: var(--oya-green); font-weight: 600"
          >politique de confidentialité</a>
          d'OYA et le traitement de mes données conformément au RGPD.
        </HandCheckbox>

        <HandCheckbox id="c3" v-model="c3">
          J'accepte de recevoir des informations sur les formations et actualités OYA par email.
        </HandCheckbox>
      </div>

      <div style="margin-top: 28px">
        <HandButton
          full
          variant="primary"
          size="lg"
          :disabled="!ready"
          @click="onContinue"
        >
          {{ ready ? 'Commencer le questionnaire' : 'Cocher les cases pour continuer' }}
          <template v-if="ready" #icon-right>
            <ArrowRight :size="16" color="#fff" />
          </template>
        </HandButton>
      </div>

      <p
        class="text-muted text-center"
        style="
          margin: 22px auto 0;
          font-size: 12px;
          line-height: 1.6;
          max-width: 540px;
        "
      >
        Conformément au RGPD, vous disposez d'un droit d'accès, de rectification et de suppression
        de vos données. Contact&nbsp;:
        <a
          href="mailto:rgpd@oya.fr"
          style="color: var(--oya-text-muted); text-decoration: underline"
        >rgpd@oya.fr</a>
        — Délégué à la protection des données&nbsp;: Boris&nbsp;Marcel.
      </p>
    </main>
  </div>
</template>

<style scoped>
@media (max-width: 720px) {
  .oya-info-grid {
    grid-template-columns: 1fr !important;
  }
}
</style>
