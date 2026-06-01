<script setup lang="ts">
/**
 * Accordion E5 « Comment fonctionne notre algo de matching ? ».
 * Documente la formule 40/40/20 + filtres éliminatoires.
 * Référence : `oya-prototype/project/results.jsx` `<Methodology>`.
 */
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <section class="bg-soft" style="padding: 56px 24px">
    <div
      class="bg-white border border-line max-w-[760px] mx-auto"
      style="border-radius: 12px; overflow: hidden"
    >
      <button
        :aria-expanded="open"
        class="w-full text-left bg-transparent border-none cursor-pointer flex items-center justify-between font-display font-medium uppercase text-night"
        style="
          padding: 22px 26px;
          gap: 16px;
          font-size: 17px;
          letter-spacing: 0.01em;
        "
        @click="open = !open"
      >
        Comment fonctionne notre algorithme de matching ?
        <span
          aria-hidden="true"
          class="grid place-items-center bg-soft"
          :style="{
            flexShrink: 0,
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            transition: 'transform 240ms var(--ease-out)',
            transform: open ? 'rotate(180deg)' : 'none',
          }"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--oya-green)"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      <div
        :style="{
          maxHeight: open ? '600px' : '0',
          overflow: 'hidden',
          transition: 'max-height 380ms var(--ease-out)',
        }"
      >
        <div
          class="text-ink"
          style="padding: 0 26px 26px; font-size: 14.5px; line-height: 1.7"
        >
          <p style="margin-top: 0">Notre score de correspondance repose sur trois critères pondérés :</p>
          <ul
            class="flex flex-col"
            style="list-style: none; padding: 0; margin: 12px 0; gap: 8px"
          >
            <li class="flex" style="gap: 12px">
              <span
                class="font-display font-medium"
                style="
                  flex-shrink: 0;
                  color: var(--oya-orange);
                  min-width: 56px;
                "
              >40 %</span>
              <span>Correspondance de vos compétences avec les prérequis du métier</span>
            </li>
            <li class="flex" style="gap: 12px">
              <span
                class="font-display font-medium"
                style="
                  flex-shrink: 0;
                  color: var(--oya-lime);
                  min-width: 56px;
                "
              >40 %</span>
              <span>Compatibilité de votre niveau de qualification</span>
            </li>
            <li class="flex" style="gap: 12px">
              <span
                class="font-display font-medium"
                style="
                  flex-shrink: 0;
                  color: var(--oya-green);
                  min-width: 56px;
                "
              >20 %</span>
              <span>Tension de recrutement sur le marché (métiers qui recrutent)</span>
            </li>
          </ul>
          <p
            class="text-muted"
            style="margin: 14px 0 0; font-style: italic"
          >
            Des filtres éliminatoires s'appliquent automatiquement selon vos contraintes
            (pénibilité, mobilité, rémunération minimale).
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
