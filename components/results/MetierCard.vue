<script setup lang="ts">
/**
 * Card métier E5 — hiérarchie « le personnel d'abord » (refonte 04/06, V2) :
 *
 *   VISIBLE par défaut : rang + score, barre, icône, titre, famille, pill
 *   marché, « Pourquoi ce métier vous correspond » (points forts).
 *
 *   REPLIÉ derrière « Explorer ce métier » : description du métier,
 *   compétences à développer, formations associées. (Rendu en v-show →
 *   réaffiché à l'impression, rien n'est perdu au print/PDF navigateur.)
 *
 * Rationale : la promesse de la page est « votre profil » — la carte mène
 * donc avec la personnalisation, l'info générique du métier est à un clic.
 * Référence : `oya-prototype/project/results.jsx` `<MetierCard>`.
 */
import { computed, ref } from 'vue'
import type { MetierResult } from '~/types'
import RankBadge from './RankBadge.vue'
import ScoreBar from './ScoreBar.vue'
import MarketStatus from './MarketStatus.vue'
import SkillBadge from './SkillBadge.vue'
import MetierIcon from './MetierIcon.vue'

const props = defineProps<{ m: MetierResult }>()

const isFirst = computed(() => props.m.rank === 1)

const scoreColor = computed(() => {
  if (props.m.rank === 1) return 'var(--oya-orange)'
  if (props.m.rank === 2) return 'var(--oya-lime)'
  return 'var(--oya-green)'
})

const cardStyle = computed(() => ({
  background: '#fff',
  border: `1.5px solid ${isFirst.value ? 'var(--oya-orange)' : 'var(--oya-line)'}`,
  borderRadius: '14px',
  padding: '24px 22px 22px',
  position: 'relative' as const,
  boxShadow: isFirst.value
    ? '0 18px 40px -22px rgba(246,162,14,.45), 0 2px 4px rgba(42,58,71,.06)'
    : '0 2px 4px rgba(42,58,71,.05), 0 8px 20px -16px rgba(42,58,71,.18)',
  transform: isFirst.value ? 'translateY(-4px)' : 'none',
}))

const expanded = ref(false)

/** Formations associées, parsées depuis la chaîne `formationsHint` ("A · B"). */
const formations = computed<string[]>(() =>
  (props.m.formationsHint || '')
    .split(' · ')
    .map((s) => s.trim())
    .filter(Boolean),
)
</script>

<template>
  <article :style="cardStyle">
    <header
      class="flex items-center justify-between flex-wrap"
      style="gap: 12px"
    >
      <RankBadge :rank="m.rank" />
      <span
        class="font-display font-medium"
        :style="{
          fontSize: '22px',
          color: scoreColor,
          letterSpacing: '0.005em',
        }"
      >
        {{ m.score }} %
      </span>
    </header>

    <div style="margin-top: 6px; margin-bottom: 4px">
      <span
        class="font-sans font-semibold uppercase text-muted"
        style="font-size: 11px; letter-spacing: 0.06em"
      >
        de correspondance
      </span>
    </div>

    <div style="margin-top: 10px; margin-bottom: 18px">
      <ScoreBar :pct="m.score" :color="scoreColor" />
    </div>

    <div class="flex items-center" style="gap: 14px">
      <div
        class="bg-soft grid place-items-center"
        style="width: 48px; height: 48px; border-radius: 12px; flex: none"
      >
        <MetierIcon :kind="m.iconKind" :color="scoreColor" :size="28" />
      </div>
      <div>
        <h3
          class="font-display font-medium uppercase text-night"
          style="
            font-size: 18px;
            line-height: 1.2;
            letter-spacing: 0.005em;
            margin: 0 0 4px;
            text-wrap: balance;
          "
        >
          {{ m.title }}
        </h3>
        <div class="font-sans font-medium text-muted" style="font-size: 12.5px">
          {{ m.family }}
        </div>
      </div>
    </div>

    <div style="margin-top: 14px">
      <MarketStatus :kind="m.market.kind" :label="m.market.label" />
    </div>

    <!-- Le personnel d'abord : pourquoi ce métier VOUS correspond -->
    <div v-if="m.strengths.length" style="margin-top: 18px">
      <div
        class="font-sans font-semibold uppercase inline-flex items-center"
        style="
          font-size: 11px;
          letter-spacing: 0.08em;
          color: var(--oya-green);
          margin-bottom: 10px;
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
        Pourquoi ce métier vous correspond
      </div>
      <div class="flex flex-wrap" style="gap: 8px">
        <SkillBadge
          v-for="(s, i) in m.strengths"
          :key="i"
          kind="have"
          :label="s"
        />
      </div>
    </div>

    <!-- CTA : révèle le détail générique du métier -->
    <div
      class="flex flex-col items-start oya-no-print"
      style="
        margin-top: 20px;
        padding-top: 18px;
        border-top: 1px dashed var(--oya-line);
        gap: 12px;
      "
    >
      <HandButton
        variant="dark"
        size="md"
        :aria-expanded="expanded"
        :aria-label="expanded ? 'Réduire le détail du métier' : 'Explorer ce métier'"
        @click="expanded = !expanded"
      >
        {{ expanded ? 'Réduire' : 'Explorer ce métier' }}
        <template #icon-right>
          <ArrowRight :size="14" color="#fff" />
        </template>
      </HandButton>
    </div>

    <!-- Détail replié : description, compétences à développer, formations.
         v-show (pas v-if) → le CSS print réaffiche tout. -->
    <div v-show="expanded" class="oya-card-detail" style="margin-top: 16px">
      <p
        class="text-ink"
        style="font-size: 14px; line-height: 1.65; margin: 0; text-wrap: pretty"
      >
        {{ m.description }}
      </p>

      <div v-if="m.gaps.length" style="margin-top: 18px">
        <div
          class="font-sans font-semibold uppercase inline-flex items-center"
          style="
            font-size: 11px;
            letter-spacing: 0.08em;
            color: var(--oya-coral);
            margin-bottom: 10px;
            gap: 8px;
          "
        >
          <span
            style="
              width: 6px;
              height: 6px;
              border-radius: 50%;
              background: var(--oya-orange);
            "
          />
          Compétences à développer
        </div>
        <div class="flex flex-wrap" style="gap: 8px">
          <SkillBadge v-for="(g, i) in m.gaps" :key="i" kind="gap" :label="g" />
        </div>
      </div>

      <!-- Formations OYA associées -->
      <div
        class="oya-no-print"
        style="
          margin-top: 18px;
          padding: 16px;
          background: var(--oya-bg-soft);
          border: 1px solid var(--oya-line);
          border-radius: 12px;
        "
      >
        <div
          class="font-sans font-semibold uppercase"
          style="font-size: 11px; letter-spacing: 0.08em; color: var(--oya-green); margin-bottom: 12px"
        >
          Formations OYA pour ce métier
        </div>

        <ul v-if="formations.length" style="list-style: none; margin: 0; padding: 0">
          <li
            v-for="(f, i) in formations"
            :key="i"
            class="text-ink"
            style="
              font-size: 13.5px;
              line-height: 1.5;
              padding: 8px 0;
              border-bottom: 1px dashed var(--oya-line);
              display: flex;
              gap: 8px;
            "
          >
            <span style="color: var(--oya-orange)">→</span>
            <span>{{ f }}</span>
          </li>
        </ul>
        <p v-else class="text-muted" style="font-size: 13px; margin: 0 0 12px">
          Le détail des formations arrive prochainement.
        </p>

        <div style="margin-top: 14px">
          <NuxtLink to="/formations" style="text-decoration: none">
            <HandButton variant="secondary" size="sm">
              Voir toutes les formations
              <template #icon-right>
                <ArrowRight :size="13" color="var(--oya-green)" />
              </template>
            </HandButton>
          </NuxtLink>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
/* Impression : le détail replié se réaffiche (description + gaps), le CTA et
   le bloc formations interactif sont masqués via .oya-no-print (global). */
@media print {
  .oya-card-detail {
    display: block !important;
  }
}
</style>
