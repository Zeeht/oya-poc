<script setup lang="ts">
/**
 * Bloc « Ce qu'on ne fait jamais » — 3 items barrés en cercle coral.
 * Référence : `oya-prototype/project/consent.jsx` section droite.
 */
const promises = [
  'Revente de vos données à des tiers',
  'Démarchage commercial sans votre accord',
  'Partage de votre profil sans anonymisation',
] as const
</script>

<template>
  <section
    class="bg-white border border-line"
    style="padding: 20px 22px; border-radius: 8px"
  >
    <h3
      class="font-sans font-semibold uppercase inline-flex items-center"
      style="
        font-size: 11px;
        letter-spacing: 0.08em;
        color: var(--oya-coral);
        margin: 0 0 14px;
        gap: 8px;
      "
    >
      <span
        style="
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--oya-coral);
        "
      />
      Ce qu'on ne fait jamais
    </h3>
    <ul
      class="flex flex-col"
      style="margin: 0; padding: 0; list-style: none; gap: 14px"
    >
      <li
        v-for="(t, i) in promises"
        :key="i"
        class="flex items-start text-ink"
        style="gap: 12px; font-size: 14px; line-height: 1.5"
      >
        <span
          aria-hidden="true"
          class="grid place-items-center"
          style="
            flex-shrink: 0;
            margin-top: 4px;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            border: 1.5px solid var(--oya-coral);
          "
        >
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path
              d="M2 2 L8 8 M8 2 L2 8"
              stroke="var(--oya-coral)"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        </span>
        {{ t }}
      </li>
    </ul>

    <div
      class="flex items-center text-muted"
      style="
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid var(--oya-line);
        gap: 8px;
        font-size: 12px;
      "
    >
      <SeedAccent :size="10" color="var(--oya-green)" />
      Hébergé en France · conforme RGPD
    </div>
  </section>
</template>
