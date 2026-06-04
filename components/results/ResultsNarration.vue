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

const props = defineProps<{
  text?: string
  /** URL publique `/partage/[token]` — bouton « Partager » masqué si absente (mode démo sans token). */
  shareUrl?: string
}>()
// Le bouton « Télécharger en PDF » vit ici (en haut de page) depuis le
// retrait de la section « Et maintenant ? » — le parent gère la génération.
const emit = defineEmits<{ (e: 'pdf'): void }>()

const showDetails = ref(false)

/* ------------------------------------------------------------------ */
/*  V2.3 — partage : réseaux directs + feuille native + copie de lien   */
/* ------------------------------------------------------------------ */

const showShare = ref(false)
const copied = ref(false)

const SHARE_TEXT =
  'Voici les 3 métiers de la transition alimentaire qui correspondent à mon profil, selon le diagnostic OYA :'

// Web Share API (mobile) → feuille native du téléphone, qui donne accès à
// Instagram, Messenger, SMS… (pas d'API web directe pour les Stories IG).
const canNativeShare = computed(
  () => import.meta.client && typeof navigator !== 'undefined' && !!navigator.share,
)

const openPopup = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer,width=640,height=560')
}

const shareTo = (network: 'whatsapp' | 'linkedin' | 'facebook') => {
  if (!props.shareUrl) return
  const u = encodeURIComponent(props.shareUrl)
  const t = encodeURIComponent(SHARE_TEXT)
  if (network === 'whatsapp') openPopup(`https://wa.me/?text=${t}%20${u}`)
  else if (network === 'linkedin') openPopup(`https://www.linkedin.com/sharing/share-offsite/?url=${u}`)
  else openPopup(`https://www.facebook.com/sharer/sharer.php?u=${u}`)
}

const onNativeShare = async () => {
  if (!props.shareUrl) return
  try {
    await navigator.share({ title: 'Mon diagnostic OYA', text: SHARE_TEXT, url: props.shareUrl })
  } catch {
    // Annulation utilisateur ou refus : rien à faire.
  }
}

const onCopy = async () => {
  if (!props.shareUrl) return
  try {
    await navigator.clipboard.writeText(props.shareUrl)
  } catch {
    // Fallback navigateurs sans clipboard API (http local, anciens mobiles).
    window.prompt('Copiez votre lien de partage :', props.shareUrl)
    return
  }
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 2200)
}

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
          <template #icon-left>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          </template>
          Télécharger en PDF
        </HandButton>
        <HandButton
          v-if="shareUrl"
          variant="secondary"
          size="sm"
          :aria-expanded="showShare"
          aria-controls="oya-share-row"
          @click="showShare = !showShare"
        >
          <template #icon-left>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" />
              <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
            </svg>
          </template>
          Partager
        </HandButton>
      </div>

      <!-- Rangée de partage : réseaux directs + natif mobile + copie -->
      <div
        v-if="shareUrl"
        v-show="showShare"
        id="oya-share-row"
        class="flex flex-wrap items-center oya-no-print"
        style="margin-top: 12px; gap: 8px"
      >
        <button class="oya-share-chip" type="button" @click="shareTo('whatsapp')">
          <svg width="15" height="15" viewBox="0 0 448 512" fill="#25D366" aria-hidden="true">
            <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
          </svg>
          WhatsApp
        </button>
        <button class="oya-share-chip" type="button" @click="shareTo('linkedin')">
          <svg width="14" height="14" viewBox="0 0 448 512" fill="#0A66C2" aria-hidden="true">
            <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 152.3z" />
          </svg>
          LinkedIn
        </button>
        <button class="oya-share-chip" type="button" @click="shareTo('facebook')">
          <svg width="14" height="14" viewBox="0 0 320 512" fill="#1877F2" aria-hidden="true">
            <path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z" />
          </svg>
          Facebook
        </button>
        <button
          v-if="canNativeShare"
          class="oya-share-chip"
          type="button"
          @click="onNativeShare"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--oya-night)" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <circle cx="5" cy="12" r="1.6" fill="var(--oya-night)" />
            <circle cx="12" cy="12" r="1.6" fill="var(--oya-night)" />
            <circle cx="19" cy="12" r="1.6" fill="var(--oya-night)" />
          </svg>
          Plus d'options…
        </button>
        <button
          class="oya-share-chip"
          type="button"
          :aria-label="copied ? 'Lien copié dans le presse-papiers' : 'Copier le lien de partage'"
          @click="onCopy"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--oya-green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          <span aria-live="polite">{{ copied ? '✓ Lien copié !' : 'Copier le lien' }}</span>
        </button>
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
/* Chips de partage — pills hand-drawn cohérentes avec la charte. */
.oya-share-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 12.5px;
  color: var(--oya-night);
  background: #fff;
  border: 1.5px solid var(--oya-line);
  border-radius: var(--radius-pill);
  padding: 8px 14px;
  cursor: pointer;
  transition: border-color 150ms, background 150ms, transform 150ms;
}
.oya-share-chip:hover {
  border-color: var(--oya-green);
  background: var(--oya-green-pale);
  transform: translateY(-1px);
}
.oya-share-chip:focus-visible {
  outline: 2px solid var(--oya-orange);
  outline-offset: 2px;
}
</style>
