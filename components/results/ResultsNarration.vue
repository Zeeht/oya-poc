<script setup lang="ts">
/**
 * Bloc « lecture personnalisée » — rend la narration IA (champ `narration` de W3).
 *
 * La narration arrive en MARKDOWN. Deux problèmes traités ici :
 *   1. mise en forme : petit rendu markdown (titres, gras, ---, paragraphes),
 *      sûr (on échappe le HTML AVANT d'appliquer le markdown → pas d'injection) ;
 *   2. redondance avec les cartes métiers : on n'affiche par défaut que l'INTRO
 *      (avant le 1er sous-titre `##`) ; le détail par métier est replié derrière
 *      un bouton « Lire l'analyse détaillée ».
 */
import { computed, ref } from 'vue'

const props = defineProps<{ text?: string }>()
// Le bouton « Télécharger en PDF » vit ici (en haut de page) depuis le
// retrait de la section « Et maintenant ? » — le parent gère la génération.
const emit = defineEmits<{ (e: 'pdf'): void }>()

const showDetails = ref(false)

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const inline = (s: string): string =>
  escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')

/** Rendu markdown minimal (titres #/##, gras **, règle ---, paragraphes). */
const renderMd = (md: string): string =>
  md
    .trim()
    .split(/\n\s*\n/)
    .map((raw) => {
      const b = raw.trim()
      if (!b) return ''
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(b)) return '<hr>'
      const h = b.match(/^(#{1,6})\s+(.*)$/)
      if (h) {
        // noUncheckedIndexedAccess : les groupes peuvent être undefined côté types.
        const level = (h[1] ?? '').length
        const tag = level <= 1 ? 'h3' : 'h4'
        return `<${tag}>${inline(h[2] ?? '')}</${tag}>`
      }
      return `<p>${inline(b).replace(/\n/g, '<br>')}</p>`
    })
    .join('')

// Découpe intro / détail au 1er sous-titre de niveau ≥ 2 (## ...).
const parts = computed(() => {
  const text = (props.text ?? '').trim()
  if (!text) return { intro: '', details: '' }
  const idx = text.search(/\n#{2,6}\s/)
  if (idx < 0) return { intro: text, details: '' }
  // on retire un éventuel séparateur '---' en fin d'intro (avant le 1er ##)
  const intro = text.slice(0, idx).replace(/\n*\s*-{3,}\s*$/, '').trim()
  return { intro, details: text.slice(idx).trim() }
})

const introHtml = computed(() => renderMd(parts.value.intro))
const detailsHtml = computed(() => renderMd(parts.value.details))
const hasContent = computed(() => parts.value.intro.length > 0)
</script>

<template>
  <!-- Lecture personnalisée (itération 04/06, retour Chahra : encadré « lettre »
       écarté — illisible). Traitement éditorial simple : chapeau en typo
       généreuse, actions regroupées sur une ligne (analyse détaillée + PDF),
       détail par métier replié (redondant avec les cartes). -->
  <section
    v-if="hasContent"
    style="background: var(--oya-bg-soft); padding: 48px 24px 44px"
    data-oya-section="narration"
  >
    <div class="max-w-[680px] mx-auto">
      <Eyebrow color="var(--oya-orange)">Votre lecture personnalisée</Eyebrow>

      <div class="oya-narration oya-narration-lead" style="margin-top: 14px" v-html="introHtml" />

      <div
        class="flex flex-wrap items-center oya-no-print"
        style="margin-top: 20px; gap: 12px"
      >
        <HandButton
          v-if="parts.details"
          variant="secondary"
          size="sm"
          :aria-expanded="showDetails"
          @click="showDetails = !showDetails"
        >
          {{ showDetails ? "Masquer l'analyse détaillée" : "Lire l'analyse détaillée par métier" }}
        </HandButton>
        <HandButton variant="dark" size="sm" @click="emit('pdf')">
          Télécharger en PDF
        </HandButton>
      </div>

      <!-- v-show → réaffiché à l'impression (rien ne se perd au print) -->
      <div
        v-if="parts.details"
        v-show="showDetails"
        class="oya-narration oya-narration-details"
        style="margin-top: 18px; padding-left: 20px; border-left: 3px solid var(--oya-line)"
        v-html="detailsHtml"
      />

      <Squiggle color="var(--oya-orange)" :width="120" />
    </div>
  </section>
</template>

<!-- Styles GLOBAUX (le contenu v-html ne reçoit pas les attributs scoped). -->
<style>
.oya-narration h3 {
  font-family: var(--font-display);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.01em;
  font-size: 20px;
  line-height: 1.2;
  color: var(--oya-night);
  margin: 22px 0 10px;
}
.oya-narration h4 {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 16px;
  color: var(--oya-night);
  margin: 20px 0 8px;
}
.oya-narration p {
  font-size: 16px;
  line-height: 1.7;
  color: var(--oya-text);
  margin: 0 0 14px;
  text-wrap: pretty;
}
.oya-narration strong {
  color: var(--oya-night);
  font-weight: 600;
}
.oya-narration hr {
  border: none;
  border-top: 1px solid var(--oya-line);
  margin: 18px 0;
}
.oya-narration > :first-child {
  margin-top: 0;
}
/* Chapeau éditorial : intro plus généreuse que le corps, lecture posée. */
.oya-narration-lead p {
  font-size: 17px;
  line-height: 1.75;
}
.oya-narration-lead h3 {
  font-size: 22px;
}
@media print {
  .oya-narration-details {
    display: block !important;
  }
}
</style>
