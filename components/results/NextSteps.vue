<script setup lang="ts">
/**
 * Section dark E5 « Et maintenant ? » avec 3 cards (PDF, conseiller,
 * formations). Référence : `oya-prototype/project/results.jsx` `<NextSteps>`.
 */
import { useRoute } from 'vue-router'

const cards = [
  {
    title: 'Creusez ces pistes',
    body: "Téléchargez vos résultats en PDF et prenez le temps d'y réfléchir.",
    cta: 'Télécharger en PDF',
    icon: 'search',
    action: 'print',
  },
  {
    title: 'Échangez avec un conseiller',
    body: 'Un entretien gratuit de 30 minutes avec un conseiller Les Cols Verts.',
    cta: 'Bientôt disponible',
    icon: 'phone',
    action: 'rdv',
  },
  {
    title: 'Explorez les formations',
    body: 'Découvrez les formations OYA pour rejoindre ces métiers.',
    cta: 'Voir les formations',
    icon: 'book',
    action: 'formations',
  },
] as const

const route = useRoute()

const onAction = (action: (typeof cards)[number]['action']) => {
  if (action === 'print') {
    // Vue d'impression dédiée (légère) dans un nouvel onglet — pas de freeze.
    const token = route.query.token ? `?token=${route.query.token}` : ''
    if (typeof window !== 'undefined') window.open(`/resultats-pdf${token}`, '_blank')
  } else if (action === 'formations') {
    navigateTo('/formations')
  }
  // 'rdv' : prise de rendez-vous — à venir.
}
</script>

<template>
  <section
    class="bg-night text-white"
    style="padding: 72px 24px 80px"
  >
    <div class="max-w-[1100px] mx-auto">
      <div class="text-center">
        <Eyebrow color="var(--oya-lime)">La suite</Eyebrow>
        <h2
          class="font-display font-medium uppercase"
          style="
            font-size: clamp(28px, 3.4vw, 38px);
            line-height: 1.15;
            letter-spacing: 0.01em;
            color: #fff;
            margin: 10px 0 0;
            text-wrap: balance;
          "
        >
          Et maintenant ?
        </h2>
      </div>
      <div
        class="oya-next-grid grid"
        style="margin-top: 40px; gap: 18px"
      >
        <div
          v-for="(c, i) in cards"
          :key="i"
          class="flex flex-col text-white"
          style="
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 14px;
            padding: 26px 24px;
            gap: 12px;
          "
        >
          <div
            class="grid place-items-center"
            style="
              width: 44px;
              height: 44px;
              border-radius: 10px;
              background: rgba(172, 203, 65, 0.16);
              color: var(--oya-lime);
            "
          >
            <svg
              v-if="c.icon === 'search'"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.7" y2="16.7" />
            </svg>
            <svg
              v-else-if="c.icon === 'phone'"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M3 12a9 9 0 1118 0v3a3 3 0 01-3 3h-1v-7h4" />
              <path d="M3 15v-3" />
              <path d="M21 18v1a3 3 0 01-3 3h-3" />
            </svg>
            <svg
              v-else
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M3 5a2 2 0 012-2h7v18H5a2 2 0 01-2-2z" />
              <path d="M21 5a2 2 0 00-2-2h-7v18h7a2 2 0 002-2z" />
            </svg>
          </div>
          <h3
            class="font-display font-medium uppercase"
            style="
              font-size: 18px;
              letter-spacing: 0.01em;
              color: #fff;
              margin: 0;
              text-wrap: balance;
            "
          >
            {{ c.title }}
          </h3>
          <p
            style="
              margin: 0;
              font-size: 14px;
              line-height: 1.6;
              color: rgba(255, 255, 255, 0.74);
              text-wrap: pretty;
            "
          >
            {{ c.body }}
          </p>
          <div style="margin-top: 6px">
            <button
              class="oya-next-cta inline-flex items-center font-sans font-semibold"
              :style="{
                background: 'transparent',
                border: '1.5px solid var(--oya-lime)',
                color: 'var(--oya-lime)',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                gap: '8px',
                transition: 'all 180ms',
                cursor: c.action === 'rdv' ? 'default' : 'pointer',
                opacity: c.action === 'rdv' ? 0.55 : 1,
              }"
              :disabled="c.action === 'rdv'"
              @click="onAction(c.action)"
            >
              {{ c.cta }}
              <ArrowRight :size="12" color="currentColor" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.oya-next-cta:hover {
  background: var(--oya-lime) !important;
  color: var(--oya-night) !important;
}
@media (min-width: 920px) {
  .oya-next-grid {
    grid-template-columns: repeat(3, 1fr) !important;
  }
}
</style>
