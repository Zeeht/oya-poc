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
  <section
    v-if="hasContent"
    style="background: var(--oya-bg-soft); padding: 56px 24px"
    data-oya-section="narration"
  >
    <div class="max-w-[680px] mx-auto">
      <Eyebrow color="var(--oya-green)">Votre lecture personnalisée</Eyebrow>

      <div
        class="oya-narration"
        style="margin-top: 16px; padding-left: 20px; border-left: 3px solid var(--oya-lime)"
        v-html="introHtml"
      />

      <div v-if="parts.details" style="margin-top: 20px">
        <HandButton variant="secondary" size="sm" @click="showDetails = !showDetails">
          {{ showDetails ? "Masquer l'analyse détaillée" : "Lire l'analyse détaillée par métier" }}
        </HandButton>

        <div
          v-if="showDetails"
          class="oya-narration"
          style="margin-top: 18px; padding-left: 20px; border-left: 3px solid var(--oya-line)"
          v-html="detailsHtml"
        />
      </div>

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
</style>
