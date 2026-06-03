<script setup lang="ts">
/**
 * SocialProof E1 — split 50/50. Gauche : grand 97 % vert sur fond green +
 * squiggle décoratif. Droite : copy + CTA discret « Découvrir Les Cols Verts ».
 * Référence : `oya-prototype/project/landing.jsx` `<SocialProof>`.
 */
import { ref } from 'vue'
import { submitLead } from '~/services/n8n'

// V0.5 — le CTA enregistre une intention (lead) au lieu d'un lien mort.
const clicked = ref(false)
const onDiscover = () => {
  clicked.value = true
  void submitLead({ kind: 'cols-verts' })
}
</script>

<template>
  <section id="cols-verts" class="bg-cream">
    <div
      class="oya-proof max-w-[1200px] mx-auto grid"
      style="grid-template-columns: 1fr 1fr; min-height: 460px"
    >
      <!-- Left — green stat -->
      <div
        class="relative overflow-hidden flex flex-col justify-center text-white"
        style="background: var(--oya-green); padding: 72px 56px"
      >
        <svg
          viewBox="0 0 200 60"
          width="180"
          height="54"
          aria-hidden="true"
          class="absolute"
          style="top: 36px; right: 36px; opacity: 0.18"
        >
          <path
            d="M 4 30 C 30 8, 70 50, 100 26 S 170 12, 196 36"
            stroke="var(--oya-lime)"
            stroke-width="3"
            fill="none"
            stroke-linecap="round"
          />
        </svg>

        <div
          class="font-display font-medium"
          style="
            font-size: clamp(96px, 12vw, 160px);
            color: var(--oya-lime);
            line-height: 0.9;
            letter-spacing: -0.02em;
          "
        >
          97 %
        </div>

        <p
          style="margin-top: 20px; font-size: 19px; line-height: 1.45; max-width: 420px; text-wrap: pretty"
        >
          des participants aux formations <b>Les Cols Verts</b> recommandent le programme à leur
          entourage.
        </p>

        <div
          class="font-sans"
          style="
            margin-top: 24px;
            font-size: 12px;
            color: rgba(255, 255, 255, 0.72);
            letter-spacing: 0.02em;
          "
        >
          Source&nbsp;: enquête interne 2022—2024, n&nbsp;=&nbsp;312 participants
        </div>
      </div>

      <!-- Right — copy -->
      <div class="flex flex-col justify-center" style="padding: 72px 56px">
        <Eyebrow color="var(--oya-green)">Pourquoi OYA</Eyebrow>
        <h2
          class="font-display font-medium uppercase text-night"
          style="
            font-size: clamp(28px, 3vw, 38px);
            line-height: 1.12;
            letter-spacing: 0.01em;
            margin: 10px 0 0;
          "
        >
          Ancré dans la <CircledWord color="var(--oya-orange)">réalité</CircledWord> du terrain
        </h2>

        <p class="text-ink" style="margin-top: 18px; font-size: 16px; line-height: 1.65">
          OYA est portée par <b>Les Cols Verts</b>, réseau spécialisé dans la formation aux métiers
          de la transition alimentaire depuis 2015. Nos recommandations ne sont pas théoriques —
          elles s'appuient sur des parcours réels et des employeurs qui recrutent.
        </p>

        <p
          class="text-night"
          style="margin-top: 14px; font-size: 16px; line-height: 1.55; font-weight: 500"
        >
          Le secteur manque de candidats. Vous avez une vraie carte à jouer.
        </p>

        <button
          type="button"
          class="inline-flex items-center font-sans font-semibold"
          style="
            margin-top: 24px;
            font-size: 14px;
            color: var(--oya-green);
            background: none;
            border: none;
            cursor: pointer;
            padding: 0;
            text-decoration: underline;
            text-underline-offset: 4px;
            gap: 8px;
            align-self: flex-start;
          "
          :disabled="clicked"
          @click="onDiscover"
        >
          {{ clicked ? 'Merci, on revient vers vous' : 'Découvrir Les Cols Verts' }}
          <ArrowRight v-if="!clicked" :size="14" color="var(--oya-green)" />
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
@media (max-width: 960px) {
  .oya-proof {
    grid-template-columns: 1fr !important;
  }
  .oya-proof > div {
    padding: 56px 32px !important;
  }
}
</style>
