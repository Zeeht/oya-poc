<script setup lang="ts">
/**
 * V2.1 — Section « Vos 90 prochains jours » (E5, sous la grille métiers).
 *
 * Itération 2 (04/06, retour Chahra : v1 timeline trop encombrante) :
 * « le chemin de la graine » — frise de croissance horizontale. Chaque
 * quinzaine est un stade de la plante (graine → germe → pousse → feuilles →
 * bouton → fleur), écho direct de la floraison de `/analyse` et du
 * `SproutLoader`. Une seule phase dépliée à la fois (pattern tabs
 * accessible) → encombrement divisé par ~3.
 *
 * À l'impression : toutes les phases sont rendues (les panneaux sont en
 * `v-show`, réaffichés par le CSS print).
 *
 * Reçoit le plan déjà résolu par le parent (payload.actionPlan ?? dérivation
 * locale) — aucune logique de génération ici.
 */
import { ref } from 'vue'
import type { ActionPlanWeek } from '~/types'

defineProps<{
  plan: readonly ActionPlanWeek[]
}>()

const active = ref(0)

/** Navigation clavier ← → entre les stades (pattern tabs). */
const onKey = (e: KeyboardEvent, count: number) => {
  if (e.key === 'ArrowRight') active.value = (active.value + 1) % count
  else if (e.key === 'ArrowLeft') active.value = (active.value - 1 + count) % count
  else return
  e.preventDefault()
}

/** « Semaines 1-2 » → « S1-2 » (libellé court sous chaque stade). */
const shortRange = (weekRange: string): string =>
  weekRange.replace(/^Semaines?\s*/i, 'S').replace(/\s/g, '')
</script>

<template>
  <section class="bg-white" style="padding: 56px 24px 60px">
    <div class="max-w-[760px] mx-auto">
      <div class="text-center">
        <Eyebrow color="var(--oya-orange)">Votre plan d'action</Eyebrow>
        <h2
          class="font-display font-medium uppercase"
          style="
            font-size: clamp(26px, 3.2vw, 36px);
            line-height: 1.15;
            letter-spacing: 0.01em;
            color: var(--oya-night);
            margin: 10px 0 0;
            text-wrap: balance;
          "
        >
          Vos 90 prochains jours
        </h2>
        <p
          style="
            margin: 12px auto 0;
            max-width: 520px;
            font-size: 15px;
            line-height: 1.6;
            color: rgba(42, 58, 71, 0.72);
            text-wrap: pretty;
          "
        >
          Deux semaines à la fois, votre projet pousse. Touchez chaque étape du
          chemin pour voir quoi faire.
        </p>
      </div>

      <!-- Le chemin de la graine : 6 stades cliquables sur une ligne de sol -->
      <div
        class="oya-growth-path"
        role="tablist"
        aria-label="Étapes du plan d'action sur 90 jours"
        @keydown="onKey($event, plan.length)"
      >
        <button
          v-for="(week, i) in plan"
          :id="`oya-plan-tab-${i}`"
          :key="week.weekRange"
          class="oya-growth-stage"
          :class="{ 'is-active': i === active }"
          role="tab"
          :aria-selected="i === active"
          :aria-controls="`oya-plan-panel-${i}`"
          :tabindex="i === active ? 0 : -1"
          :title="`${week.weekRange} — ${week.focus}`"
          @click="active = i"
        >
          <!-- Stade de croissance (style SproutLoader : strokes crayon) -->
          <svg viewBox="0 0 40 44" width="38" height="42" aria-hidden="true" style="overflow: visible">
            <!-- Ligne de sol commune -->
            <path
              d="M 4 34 C 12 32.6, 24 35, 36 33.6"
              stroke="var(--oya-soil)"
              stroke-width="2"
              fill="none"
              stroke-linecap="round"
            />
            <!-- 1. Graine -->
            <g v-if="i === 0">
              <ellipse cx="20" cy="33" rx="3.4" ry="2.4" fill="var(--oya-soil-deep)" />
            </g>
            <!-- 2. Germe -->
            <g v-else-if="i === 1" fill="none" stroke-linecap="round">
              <ellipse cx="20" cy="33.6" rx="3" ry="2.1" fill="var(--oya-soil-deep)" stroke="none" />
              <path d="M 20 32 C 19.4 28.5, 20.8 26.5, 22.5 25.4" stroke="var(--oya-green)" stroke-width="2.2" />
            </g>
            <!-- 3. Pousse (2 feuilles) -->
            <g v-else-if="i === 2" fill="none" stroke-linecap="round">
              <path d="M 20 34 C 19.6 29, 20.4 25.5, 20 21.5" stroke="var(--oya-green)" stroke-width="2.2" />
              <path d="M 20 25 C 16.5 24.4, 14.6 22, 14.2 19.4 C 17.4 19.6, 19.6 21.6, 20 25 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
              <path d="M 20 23 C 23.4 22.4, 25.4 20, 25.8 17.6 C 22.6 17.8, 20.4 19.8, 20 23 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
            </g>
            <!-- 4. Feuilles (plante établie) -->
            <g v-else-if="i === 3" fill="none" stroke-linecap="round">
              <path d="M 20 34 C 19.6 27, 20.4 20.5, 20 14.5" stroke="var(--oya-green)" stroke-width="2.2" />
              <path d="M 20 28 C 16 27.4, 13.8 25, 13.4 22 C 17 22.2, 19.6 24.4, 20 28 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
              <path d="M 20 26 C 24 25.4, 26.2 23, 26.6 20 C 23 20.2, 20.4 22.4, 20 26 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
              <path d="M 20 20 C 16.8 19.5, 15 17.4, 14.7 15 C 17.7 15.2, 19.7 17, 20 20 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
            </g>
            <!-- 5. Bouton (fleur fermée) -->
            <g v-else-if="i === 4" fill="none" stroke-linecap="round">
              <path d="M 20 34 C 19.6 26.5, 20.4 19.5, 20 13.5" stroke="var(--oya-green)" stroke-width="2.2" />
              <path d="M 20 28 C 16.2 27.4, 14.2 25, 13.8 22.2 C 17.2 22.4, 19.6 24.5, 20 28 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
              <path d="M 20 25 C 23.8 24.4, 25.8 22, 26.2 19.2 C 22.8 19.4, 20.4 21.5, 20 25 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
              <ellipse cx="20" cy="11" rx="3.6" ry="4.6" fill="var(--oya-orange)" stroke="var(--oya-orange-hover)" stroke-width="1.2" />
            </g>
            <!-- 6. Fleur épanouie -->
            <g v-else fill="none" stroke-linecap="round">
              <path d="M 20 34 C 19.6 27, 20.4 21, 20 16" stroke="var(--oya-green)" stroke-width="2.2" />
              <path d="M 20 29 C 16.2 28.4, 14.2 26, 13.8 23.2 C 17.2 23.4, 19.6 25.5, 20 29 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
              <path d="M 20 26 C 23.8 25.4, 25.8 23, 26.2 20.2 C 22.8 20.4, 20.4 22.5, 20 26 Z" fill="var(--oya-lime)" stroke="var(--oya-green)" stroke-width="1.4" />
              <g fill="var(--oya-orange)">
                <ellipse cx="20" cy="5.6" rx="2.6" ry="3.4" />
                <ellipse cx="14.8" cy="9.4" rx="2.6" ry="3.4" transform="rotate(-72 14.8 9.4)" />
                <ellipse cx="16.8" cy="15.4" rx="2.6" ry="3.4" transform="rotate(-144 16.8 15.4)" />
                <ellipse cx="23.2" cy="15.4" rx="2.6" ry="3.4" transform="rotate(144 23.2 15.4)" />
                <ellipse cx="25.2" cy="9.4" rx="2.6" ry="3.4" transform="rotate(72 25.2 9.4)" />
              </g>
              <circle cx="20" cy="10.6" r="2.6" fill="var(--oya-coral)" />
            </g>
          </svg>
          <span class="oya-growth-label font-sans">{{ shortRange(week.weekRange) }}</span>
        </button>
      </div>

      <!-- Panneau de la phase active (tous rendus → imprimables) -->
      <div style="margin-top: 18px">
        <div
          v-for="(week, i) in plan"
          v-show="i === active"
          :id="`oya-plan-panel-${i}`"
          :key="week.weekRange"
          class="oya-plan-panel"
          role="tabpanel"
          :aria-labelledby="`oya-plan-tab-${i}`"
          style="position: relative; isolation: isolate; padding: 24px 26px 26px"
        >
          <Frame stroke="var(--oya-stroke-soft)" fill="var(--oya-bg-cream)" :tall="true" />
          <span
            class="font-sans font-semibold uppercase"
            style="font-size: 11px; letter-spacing: 0.08em; color: var(--oya-green)"
          >
            {{ week.weekRange }}
          </span>
          <h3
            class="font-display font-medium uppercase"
            style="
              font-size: 18px;
              letter-spacing: 0.01em;
              color: var(--oya-night);
              margin: 4px 0 0;
              text-wrap: balance;
            "
          >
            {{ week.focus }}
          </h3>
          <ul style="margin: 12px 0 0; padding: 0; list-style: none; display: grid; gap: 8px">
            <li
              v-for="action in week.actions"
              :key="action.label"
              class="flex items-start"
              style="gap: 10px"
            >
              <HandCheck :size="20" color="var(--oya-green)" style="flex: none; margin-top: 1px" />
              <span
                style="
                  font-size: 14.5px;
                  line-height: 1.55;
                  color: rgba(42, 58, 71, 0.86);
                  text-wrap: pretty;
                "
              >
                {{ action.label }}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.oya-growth-path {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 4px;
  margin-top: 30px;
  padding: 0 6px;
  position: relative;
}
/* Pointillé crayon reliant les stades, posé au niveau du sol */
.oya-growth-path::before {
  content: '';
  position: absolute;
  left: 28px;
  right: 28px;
  bottom: 36px;
  height: 2px;
  background: repeating-linear-gradient(
    to right,
    rgba(42, 58, 71, 0.22) 0 7px,
    transparent 7px 13px
  );
}
.oya-growth-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 6px 6px;
  background: transparent;
  border: 2px solid transparent;
  border-radius: 50% 46% 52% 48% / 48% 52% 46% 54%; /* wobbly charte */
  cursor: pointer;
  transition: border-color 160ms, background 160ms, transform 160ms;
  position: relative;
  z-index: 1;
}
.oya-growth-stage:hover {
  background: var(--oya-bg-cream);
  transform: translateY(-2px);
}
.oya-growth-stage.is-active {
  border-color: var(--oya-orange);
  background: var(--oya-bg-cream);
}
.oya-growth-stage:focus-visible {
  outline: 2px solid var(--oya-orange);
  outline-offset: 2px;
}
.oya-growth-stage svg {
  opacity: 0.55;
  filter: saturate(0.55);
  transition: opacity 160ms, filter 160ms;
}
.oya-growth-stage:hover svg,
.oya-growth-stage.is-active svg {
  opacity: 1;
  filter: none;
}
.oya-growth-label {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: rgba(42, 58, 71, 0.6);
}
.oya-growth-stage.is-active .oya-growth-label {
  color: var(--oya-night);
}

@media (max-width: 480px) {
  .oya-growth-stage svg {
    width: 30px;
    height: 34px;
  }
  .oya-growth-path::before {
    bottom: 32px;
  }
}

/* Impression : le chemin interactif disparaît, toutes les phases s'affichent. */
@media print {
  .oya-growth-path {
    display: none;
  }
  .oya-plan-panel {
    display: block !important;
    break-inside: avoid;
  }
  .oya-plan-panel + .oya-plan-panel {
    margin-top: 14px;
  }
}
</style>
