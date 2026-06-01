<script setup lang="ts">
/**
 * Sous-composant : tout le contenu central de la page E4 (sans navbar).
 * Extrait pour que `pages/analyse.vue` reste sous 200 lignes.
 */
import SproutCircle from './SproutCircle.vue'
import StepList from './StepList.vue'

defineProps<{
  pct: number
  stepIdx: number
  longWait: boolean
  steps: readonly string[]
  done: boolean
}>()

defineEmits<{ (e: 'continue'): void }>()
</script>

<template>
  <SproutCircle :pct="pct" />

  <div style="margin-top: 12px">
    <Eyebrow color="var(--oya-green)">
      {{ done ? 'Analyse terminée' : "L'analyse pousse" }}
    </Eyebrow>
    <h2
      class="font-display font-medium uppercase text-night"
      style="
        font-size: clamp(24px, 3vw, 32px);
        line-height: 1.18;
        letter-spacing: 0.01em;
        margin: 10px 0 0;
        text-wrap: pretty;
      "
    >
      <template v-if="done">
        Vos résultats sont
        <CircledWord color="var(--oya-orange)">prêts</CircledWord>
      </template>
      <template v-else> Analyse de votre profil en cours… </template>
    </h2>
  </div>

  <p
    class="text-muted"
    style="margin-top: 14px; font-size: 15px; line-height: 1.6; max-width: 480px"
  >
    Nous croisons vos réponses avec <b>80+ métiers</b> de la transition alimentaire et leurs
    compétences requises.
  </p>

  <StepList :steps="steps" :active-idx="stepIdx" :done="done" />

  <div
    class="inline-flex items-center text-muted"
    style="margin-top: 14px; font-size: 12px; gap: 8px"
  >
    <SeedAccent :size="10" color="var(--oya-green)" />
    Vos données ne sont jamais partagées sans votre consentement.
  </div>

  <div style="width: 100%; max-width: 460px; margin-top: 32px">
    <div
      style="
        height: 8px;
        border-radius: var(--radius-pill);
        background: rgba(231, 226, 216, 0.7);
        overflow: hidden;
        position: relative;
      "
    >
      <div
        :style="{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${pct}%`,
          background:
            'linear-gradient(90deg, var(--oya-orange) 0%, var(--oya-orange-light) 100%)',
          transition: 'width 380ms var(--ease-out)',
          boxShadow: '0 0 8px rgba(246,162,14,.45)',
        }"
      />
    </div>
    <div
      class="font-sans text-muted"
      style="margin-top: 10px; font-size: 12px; letter-spacing: 0.02em"
    >
      <template v-if="longWait">Encore quelques instants…</template>
      <template v-else-if="done">Analyse terminée</template>
      <template v-else>Analyse en cours — merci de patienter</template>
    </div>
  </div>

  <div
    v-if="done"
    style="margin-top: 32px; animation: oyaFadeUp 540ms var(--ease-out) both"
  >
    <HandButton variant="primary" size="lg" @click="$emit('continue')">
      Découvrir mes résultats
      <template #icon-right>
        <ArrowRight :size="16" color="#fff" />
      </template>
    </HandButton>
  </div>
</template>
