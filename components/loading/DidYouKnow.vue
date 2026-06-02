<script setup lang="ts">
/**
 * Did-you-know E4 — encart lime borderLeft avec un fait choisi aléatoirement
 * dans une liste statique. Référence : `oya-prototype/project/loading.jsx`.
 */
import { ref, onMounted } from 'vue'

const FACTS = [
  "La transition alimentaire représente aujourd'hui plus de 3,5 millions d'actifs en France, dans des métiers aussi variés que maraîcher, logisticien du bio, cuisinier en restauration collective ou chargé de projet en coopérative alimentaire.",
  "55 % des employeurs du secteur alimentaire durable déclarent avoir du mal à recruter des profils qualifiés. Votre reconversion tombe au bon moment.",
  "Les formations courtes de reconversion (3 à 6 mois) dans le secteur alimentaire affichent des taux d'insertion supérieurs à 80 % à 6 mois.",
] as const

const fact = ref<string>(FACTS[0])

onMounted(() => {
  const idx = Math.floor(Math.random() * FACTS.length)
  fact.value = FACTS[idx] ?? FACTS[0]
})
</script>

<template>
  <aside
    style="
      background: rgba(172, 203, 65, 0.15);
      border-left: 3px solid var(--oya-lime);
      border-radius: 0 8px 8px 0;
      padding: 18px 22px;
      animation: oyaFadeUp 480ms var(--ease-out) both;
    "
  >
    <div
      class="font-sans font-semibold uppercase inline-flex items-center"
      style="
        font-size: 11px;
        letter-spacing: 0.08em;
        color: var(--oya-green);
        margin-bottom: 8px;
        gap: 8px;
      "
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M12 2a7 7 0 00-4 12c1 1 2 2 2 4h4c0-2 1-3 2-4a7 7 0 00-4-12z" />
      </svg>
      Le saviez-vous ?
    </div>
    <p
      class="text-ink"
      style="margin: 0; font-size: 14px; line-height: 1.6; text-wrap: pretty"
    >
      {{ fact }}
    </p>
  </aside>
</template>
