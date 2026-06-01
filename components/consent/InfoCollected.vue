<script setup lang="ts">
/**
 * Bloc « Ce qu'on collecte » — 3 items avec pictogrammes thin-line custom.
 * Référence : `oya-prototype/project/consent.jsx` `InfoItem` + section gauche.
 */

const items = [
  {
    icon: 'clipboard',
    title: 'Vos réponses au questionnaire',
    body: 'Pour calculer votre score de correspondance avec les métiers de la transition alimentaire.',
  },
  {
    icon: 'mail',
    title: 'Votre adresse email (étape suivante)',
    body: 'Pour vous envoyer vos résultats. Nous ne vous démarchons pas sans votre accord explicite.',
  },
  {
    icon: 'chart',
    title: 'Des données anonymisées',
    body: "Pour améliorer la qualité de nos recommandations. Jamais de données nominatives partagées.",
  },
] as const
</script>

<template>
  <section
    class="bg-soft border border-line"
    style="padding: 20px 22px 14px; border-radius: 8px"
  >
    <h3
      class="font-sans font-semibold uppercase inline-flex items-center"
      style="
        font-size: 11px;
        letter-spacing: 0.08em;
        color: var(--oya-green);
        margin: 0 0 8px;
        gap: 8px;
      "
    >
      <span
        style="
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--oya-green);
        "
      />
      Ce qu'on collecte
    </h3>
    <ul style="margin: 0; padding: 0">
      <li
        v-for="(it, i) in items"
        :key="i"
        class="flex"
        style="gap: 16px; padding: 14px 0; list-style: none"
      >
        <div
          class="bg-soft border border-line grid place-items-center"
          style="
            flex-shrink: 0;
            width: 40px;
            height: 40px;
            border-radius: 8px;
            color: var(--oya-green);
          "
        >
          <!-- Pictograms inline, 1.5 stroke, 22×22 -->
          <svg
            v-if="it.icon === 'clipboard'"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="6" y="4" width="12" height="17" rx="2" />
            <rect x="9" y="2" width="6" height="4" rx="1" fill="currentColor" stroke="none" opacity="0.15" />
            <rect x="9" y="2" width="6" height="4" rx="1" />
            <path d="M9 11h6M9 14h6M9 17h4" />
          </svg>
          <svg
            v-else-if="it.icon === 'mail'"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="6" width="18" height="13" rx="2" />
            <path d="M3 8l9 6 9-6" />
          </svg>
          <svg
            v-else
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M4 20h16" />
            <path d="M7 17v-5M11 17V8M15 17v-7M19 17V5" />
          </svg>
        </div>
        <div>
          <div
            class="font-sans font-semibold text-night"
            style="font-size: 14px; margin-bottom: 4px"
          >
            {{ it.title }}
          </div>
          <div class="text-ink" style="font-size: 14px; line-height: 1.55">
            {{ it.body }}
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>
