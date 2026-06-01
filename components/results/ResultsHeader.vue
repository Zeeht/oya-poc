<script setup lang="ts">
/**
 * Header E5 — section dark avec leaf accents en coins, eyebrow, gros titre,
 * paragraphe et liste de pills avec checkmarks (filtres appliqués).
 * Référence : `oya-prototype/project/results.jsx` `<ResultsHeader>`.
 */
defineProps<{
  filters: readonly string[]
}>()
</script>

<template>
  <section
    class="bg-night text-white relative overflow-hidden"
    style="padding: 64px 24px 72px"
  >
    <div
      aria-hidden="true"
      class="absolute"
      style="top: 28px; right: 32px; opacity: 0.35; transform: rotate(18deg)"
    >
      <LeafAccent :size="48" />
    </div>
    <div
      aria-hidden="true"
      class="absolute"
      style="bottom: -10px; left: -8px; opacity: 0.15; transform: rotate(-30deg)"
    >
      <SeedAccent :size="64" color="var(--oya-lime)" />
    </div>

    <div class="max-w-[880px] mx-auto relative">
      <span
        class="font-sans font-semibold uppercase inline-flex items-center"
        style="
          font-size: 12px;
          letter-spacing: 0.12em;
          color: var(--oya-lime);
          gap: 8px;
        "
      >
        <span
          style="
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: var(--oya-lime);
          "
        />
        Votre diagnostic est prêt
      </span>

      <h1
        class="font-display font-medium uppercase"
        style="
          font-size: clamp(32px, 5vw, 52px);
          line-height: 1.1;
          letter-spacing: 0.005em;
          color: #fff;
          margin: 16px 0 0;
          max-width: 760px;
          text-wrap: balance;
        "
      >
        Voici les métiers qui correspondent à
        <CircledWord color="var(--oya-orange)">votre profil</CircledWord>
      </h1>

      <p
        style="
          margin-top: 18px;
          font-size: 16px;
          line-height: 1.65;
          color: rgba(255, 255, 255, 0.78);
          max-width: 620px;
          text-wrap: pretty;
        "
      >
        Basé sur vos réponses, voici les <b style="color: #fff">3 métiers</b> de la transition
        alimentaire les plus compatibles avec votre profil, vos compétences et vos contraintes.
      </p>

      <div class="flex flex-wrap" style="margin-top: 26px; gap: 8px">
        <span
          v-for="(f, i) in filters"
          :key="i"
          class="font-sans font-medium inline-flex items-center"
          style="
            background: rgba(255, 255, 255, 0.13);
            border: 1px solid rgba(255, 255, 255, 0.18);
            color: #fff;
            padding: 7px 12px;
            border-radius: var(--radius-pill);
            font-size: 12.5px;
            gap: 8px;
          "
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          {{ f }}
        </span>
      </div>
    </div>
  </section>
</template>
