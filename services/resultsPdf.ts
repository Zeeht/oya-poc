/**
 * Génération du PDF des résultats côté client (jsPDF) — refonte V2 (04/06).
 *
 * Pourquoi jsPDF et pas window.print() : l'impression navigateur freezait
 * (cf. Journal §14). Ici on construit le fichier en mémoire et on le télécharge
 * directement — aucune boîte d'impression, aucun blocage.
 *
 * Document on-brand :
 *  - polices de la charte embarquées (Fredoka display / Poppins texte,
 *    TTF locaux `public/fonts/`, fallback helvetica si introuvables) ;
 *  - bandeau night + logo blanc + soulignement orange « à la main » ;
 *  - lecture personnalisée (intro de la narration, markdown nettoyé) ;
 *  - 3 cartes métiers (badge rang, barre de score, points forts / à
 *    développer / formations) ;
 *  - plan d'action 90 jours avec cases à cocher (document fait pour vivre
 *    imprimé sur le frigo) ;
 *  - pied de page sur chaque page.
 *
 * Dépendance : `jspdf` (import dynamique → chargé au clic, code-splitté).
 */
import type { jsPDF } from 'jspdf'
import type { ActionPlanWeek, MetierResult, ResultsPayload } from '~/types'
import { buildActionPlan } from '~/services/actionPlan'

/* ------------------------------------------------------------------ */
/*  Charte (valeurs de assets/css/tokens.css)                          */
/* ------------------------------------------------------------------ */

type RGB = [number, number, number]
const NIGHT: RGB = [42, 58, 71]
const ORANGE: RGB = [246, 162, 14]
const GREEN: RGB = [63, 136, 107]
const LIME: RGB = [172, 203, 65]
const CORAL: RGB = [244, 111, 76]
const INK: RGB = [58, 70, 80]
const MUTED: RGB = [122, 130, 136]
const LINE: RGB = [228, 222, 210]
const CREAM: RGB = [255, 252, 246]
const SOFT: RGB = [247, 244, 238]

const MARGIN = 48

/* ------------------------------------------------------------------ */
/*  Chargement des assets (polices charte + logo) — tolérant aux pannes */
/* ------------------------------------------------------------------ */

const toBase64 = (buf: ArrayBuffer): string => {
  const bytes = new Uint8Array(buf)
  let bin = ''
  const CHUNK = 0x8000
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  }
  return btoa(bin)
}

const fetchBase64 = async (path: string): Promise<string | null> => {
  try {
    const res = await fetch(path)
    if (!res.ok) return null
    return toBase64(await res.arrayBuffer())
  } catch {
    return null
  }
}

/** Polices effectives (charte si chargée, sinon fallback helvetica). */
interface Fonts {
  display: string // titres (Fredoka Medium)
  sans: string // corps (Poppins)
  hasBrand: boolean
}

const registerFonts = async (doc: jsPDF): Promise<Fonts> => {
  const [fredoka, poppins, poppinsSb] = await Promise.all([
    fetchBase64('/fonts/Fredoka-Medium.ttf'),
    fetchBase64('/fonts/Poppins-Regular.ttf'),
    fetchBase64('/fonts/Poppins-SemiBold.ttf'),
  ])
  if (!fredoka || !poppins || !poppinsSb) {
    return { display: 'helvetica', sans: 'helvetica', hasBrand: false }
  }
  doc.addFileToVFS('Fredoka-Medium.ttf', fredoka)
  doc.addFont('Fredoka-Medium.ttf', 'Fredoka', 'normal')
  doc.addFileToVFS('Poppins-Regular.ttf', poppins)
  doc.addFont('Poppins-Regular.ttf', 'Poppins', 'normal')
  doc.addFileToVFS('Poppins-SemiBold.ttf', poppinsSb)
  doc.addFont('Poppins-SemiBold.ttf', 'Poppins', 'bold')
  return { display: 'Fredoka', sans: 'Poppins', hasBrand: true }
}

/* ------------------------------------------------------------------ */
/*  Narration : markdown → blocs texte propres                          */
/* ------------------------------------------------------------------ */

interface NarrationBlock {
  kind: 'heading' | 'paragraph'
  text: string
}

/** Intro de la narration (avant le 1er `##`), markdown nettoyé. */
const narrationIntroBlocks = (narration?: string): NarrationBlock[] => {
  const text = (narration ?? '').trim()
  if (!text) return []
  const idx = text.search(/\n#{2,6}\s/)
  const intro = (idx < 0 ? text : text.slice(0, idx)).replace(/\n*\s*-{3,}\s*$/, '').trim()
  return intro
    .split(/\n\s*\n/)
    .map((raw) => raw.trim())
    .filter((b) => b && !/^(-{3,}|\*{3,}|_{3,})$/.test(b))
    .map((b) => {
      const h = b.match(/^#{1,6}\s+(.*)$/)
      const clean = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\n/g, ' ').trim()
      if (h) return { kind: 'heading' as const, text: clean(h[1] ?? '') }
      return { kind: 'paragraph' as const, text: clean(b) }
    })
}

/* ------------------------------------------------------------------ */
/*  Générateur                                                          */
/* ------------------------------------------------------------------ */

/** Construit le document (séparé du téléchargement → testable hors navigateur). */
export const buildResultsPdf = async (payload: ResultsPayload): Promise<jsPDF> => {
  const { jsPDF: JsPdf } = await import('jspdf')
  const doc = new JsPdf({ unit: 'pt', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const contentW = pageW - MARGIN * 2
  const FOOT_ZONE = 56

  const F = await registerFonts(doc)
  const logo = await fetchBase64('/assets/logo-white.png')

  let y = 0

  const ensure = (needed: number) => {
    if (y + needed > pageH - FOOT_ZONE) {
      doc.addPage()
      y = MARGIN
    }
  }

  const setText = (font: string, style: 'normal' | 'bold', size: number, color: RGB) => {
    doc.setFont(font, F.hasBrand && font === F.display ? 'normal' : style)
    doc.setFontSize(size)
    doc.setTextColor(...color)
  }

  /** Paragraphe avec wrap + saut de page ligne à ligne. */
  const para = (
    text: string,
    opts: {
      font?: string
      style?: 'normal' | 'bold'
      size?: number
      color?: RGB
      lead?: number
      gap?: number
      x?: number
      width?: number
    } = {},
  ) => {
    const {
      font = F.sans,
      style = 'normal',
      size = 10.5,
      color = INK,
      lead = size * 1.55,
      gap = 6,
      x = MARGIN,
      width = contentW,
    } = opts
    setText(font, style, size, color)
    const lines = doc.splitTextToSize(text, width) as string[]
    for (const ln of lines) {
      ensure(lead)
      doc.text(ln, x, y)
      y += lead
    }
    y += gap
  }

  /** Eyebrow charte : pastille + label uppercase espacé. */
  const eyebrow = (label: string, color: RGB) => {
    ensure(26)
    doc.setFillColor(...color)
    doc.circle(MARGIN + 3, y - 3, 3, 'F')
    setText(F.sans, 'bold', 8.5, color)
    doc.setCharSpace(1)
    doc.text(label.toUpperCase(), MARGIN + 12, y)
    doc.setCharSpace(0)
    y += 18
  }

  /** Titre de section (display). */
  const sectionTitle = (text: string) => {
    ensure(26)
    setText(F.display, 'bold', 17, NIGHT)
    doc.text(text.toUpperCase(), MARGIN, y)
    y += 24
  }

  /** Soulignement « à la main » (double passe crayon). */
  const handUnderline = (x: number, yy: number, w: number, color: RGB) => {
    doc.setDrawColor(...color)
    doc.setLineWidth(2)
    doc.lines([[w * 0.45, -1.6, w * 0.8, 1.4, w, 0.2]], x, yy, [1, 1], 'S', false)
    doc.setLineWidth(1)
    doc.lines([[w * 0.4, 1.2, w * 0.75, -1, w * 0.92, 0.6]], x + 4, yy + 3.4, [1, 1], 'S', false)
  }

  /* ----------------------- Bandeau d'en-tête ----------------------- */

  const BAND_H = 128
  doc.setFillColor(...NIGHT)
  doc.rect(0, 0, pageW, BAND_H, 'F')

  if (logo) {
    // logo-white.png : 415×258 → ratio ≈ 1.609
    const lh = 30
    doc.addImage(`data:image/png;base64,${logo}`, 'PNG', MARGIN, 26, lh * 1.609, lh)
  } else {
    setText(F.display, 'bold', 18, [255, 255, 255])
    doc.text('OYA', MARGIN, 46)
  }

  let dateStr = ''
  try {
    dateStr = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(
      new Date(payload.generatedAt),
    )
  } catch {
    dateStr = ''
  }
  if (dateStr) {
    setText(F.sans, 'normal', 8.5, [255, 255, 255])
    doc.setTextColor(255, 255, 255)
    doc.text(dateStr, pageW - MARGIN, 42, { align: 'right' })
  }

  setText(F.display, 'bold', 25, [255, 255, 255])
  doc.text('VOS RÉSULTATS', MARGIN, 92)
  handUnderline(MARGIN + 1, 100, 118, ORANGE)

  setText(F.sans, 'normal', 9.5, [203, 210, 216])
  doc.text("Diagnostic d'orientation — métiers de la transition alimentaire", MARGIN, 116)

  y = BAND_H + 26

  /* -------------------------- Filtres (pills) ---------------------- */

  if (payload.filters.length) {
    setText(F.sans, 'bold', 8, NIGHT)
    let px = MARGIN
    const ph = 17
    for (const f of payload.filters) {
      const tw = doc.getTextWidth(f)
      const pw = tw + 26
      if (px + pw > pageW - MARGIN) {
        px = MARGIN
        y += ph + 6
      }
      doc.setFillColor(...SOFT)
      doc.setDrawColor(...LINE)
      doc.setLineWidth(0.8)
      doc.roundedRect(px, y - 12, pw, ph, ph / 2, ph / 2, 'FD')
      doc.setDrawColor(...GREEN)
      doc.setLineWidth(1.2)
      doc.line(px + 9, y - 3.4, px + 11.4, y - 1.2)
      doc.line(px + 11.4, y - 1.2, px + 15.6, y - 7)
      doc.setTextColor(...NIGHT)
      doc.text(f, px + 20, y)
      px += pw + 7
    }
    y += 30
  }

  /* --------------------- Lecture personnalisée --------------------- */

  const blocks = narrationIntroBlocks(payload.narration)
  if (blocks.length) {
    eyebrow('Votre lecture personnalisée', ORANGE)
    for (const b of blocks) {
      if (b.kind === 'heading') {
        para(b.text.toUpperCase(), { font: F.display, size: 14, color: NIGHT, lead: 17, gap: 4 })
      } else {
        para(b.text, { size: 10.5, color: INK, lead: 16.5, gap: 7 })
      }
    }
    y += 10
  }

  /* -------------------------- Cartes métiers ----------------------- */

  eyebrow('Les 3 métiers qui vous correspondent', GREEN)

  const CARD_PAD = 16
  const cardInnerW = contentW - CARD_PAD * 2

  /** Pré-calcul des lignes d'une carte → hauteur exacte (carte insécable). */
  const prepareCard = (m: MetierResult) => {
    setText(F.display, 'bold', 12.5, NIGHT)
    const titleLines = doc.splitTextToSize(m.title, cardInnerW - 130) as string[]
    setText(F.sans, 'normal', 9.5, INK)
    const descLines = doc.splitTextToSize(m.description, cardInnerW) as string[]
    setText(F.sans, 'normal', 9.5, GREEN)
    const strengthLines = m.strengths.map(
      (s) => doc.splitTextToSize(s, cardInnerW - 14) as string[],
    )
    const gapLines = m.gaps.map((g) => doc.splitTextToSize(g, cardInnerW - 14) as string[])
    const hintLines = m.formationsHint
      ? (doc.splitTextToSize(`→  Formations : ${m.formationsHint}`, cardInnerW) as string[])
      : []
    let h = CARD_PAD * 2
    h += Math.max(titleLines.length * 15, 20) + 8 // rang + titre + score
    h += 12 // barre de score
    h += 14 // famille · marché
    h += descLines.length * 13.5 + 8
    if (m.strengths.length) h += 16 + strengthLines.reduce((a, l) => a + l.length * 13, 0) + 4
    if (m.gaps.length) h += 16 + gapLines.reduce((a, l) => a + l.length * 13, 0) + 4
    if (hintLines.length) h += hintLines.length * 13 + 3
    return { titleLines, descLines, strengthLines, gapLines, hintLines, height: h }
  }

  const scoreColor = (rank: number): RGB => (rank === 1 ? ORANGE : rank === 2 ? LIME : GREEN)

  for (const m of payload.metiers) {
    const prep = prepareCard(m)
    ensure(prep.height + 14)
    const top = y
    const col = scoreColor(m.rank)

    // Cadre
    doc.setDrawColor(...(m.rank === 1 ? ORANGE : LINE))
    doc.setLineWidth(m.rank === 1 ? 1.4 : 1)
    doc.setFillColor(...(m.rank === 1 ? CREAM : ([255, 255, 255] as RGB)))
    doc.roundedRect(MARGIN, top, contentW, prep.height, 10, 10, 'FD')

    let cy = top + CARD_PAD + 6

    // Badge rang + titre + score
    doc.setFillColor(...col)
    doc.circle(MARGIN + CARD_PAD + 9, cy, 9.5, 'F')
    setText(F.display, 'bold', 9, [255, 255, 255])
    doc.text(String(m.rank), MARGIN + CARD_PAD + 9, cy + 3, { align: 'center' })

    setText(F.display, 'bold', 12.5, NIGHT)
    prep.titleLines.forEach((ln, i) => {
      doc.text(ln.toUpperCase(), MARGIN + CARD_PAD + 26, cy + 4 + i * 15)
    })

    setText(F.display, 'bold', 16, col)
    doc.text(`${m.score} %`, MARGIN + contentW - CARD_PAD, cy + 5, { align: 'right' })

    cy += Math.max(prep.titleLines.length * 15, 20) + 8

    // Barre de score
    const barW = cardInnerW
    doc.setFillColor(241, 236, 228)
    doc.roundedRect(MARGIN + CARD_PAD, cy, barW, 5, 2.5, 2.5, 'F')
    doc.setFillColor(...col)
    doc.roundedRect(MARGIN + CARD_PAD, cy, Math.max(8, (barW * m.score) / 100), 5, 2.5, 2.5, 'F')
    cy += 12 + 2

    // Famille · marché
    setText(F.sans, 'normal', 8.5, MUTED)
    doc.text(`${m.family}  ·  ${m.market.label}`, MARGIN + CARD_PAD, cy + 6)
    cy += 14 + 2

    // Description
    setText(F.sans, 'normal', 9.5, INK)
    prep.descLines.forEach((ln) => {
      doc.text(ln, MARGIN + CARD_PAD, cy + 6)
      cy += 13.5
    })
    cy += 8

    // Points forts
    if (m.strengths.length) {
      setText(F.sans, 'bold', 8, GREEN)
      doc.setCharSpace(0.8)
      doc.text('POURQUOI CE MÉTIER VOUS CORRESPOND', MARGIN + CARD_PAD, cy + 6)
      doc.setCharSpace(0)
      cy += 16
      setText(F.sans, 'normal', 9.5, [44, 100, 78])
      prep.strengthLines.forEach((lines) => {
        doc.setFillColor(...LIME)
        doc.circle(MARGIN + CARD_PAD + 3, cy + 2.6, 2.2, 'F')
        lines.forEach((ln, i) => {
          doc.text(ln, MARGIN + CARD_PAD + 12, cy + 6 + i * 13)
        })
        cy += lines.length * 13
      })
      cy += 4
    }

    // À développer
    if (m.gaps.length) {
      setText(F.sans, 'bold', 8, CORAL)
      doc.setCharSpace(0.8)
      doc.text('COMPÉTENCES À DÉVELOPPER', MARGIN + CARD_PAD, cy + 6)
      doc.setCharSpace(0)
      cy += 16
      setText(F.sans, 'normal', 9.5, MUTED)
      prep.gapLines.forEach((lines) => {
        doc.setFillColor(...ORANGE)
        doc.circle(MARGIN + CARD_PAD + 3, cy + 2.6, 2.2, 'F')
        lines.forEach((ln, i) => {
          doc.text(ln, MARGIN + CARD_PAD + 12, cy + 6 + i * 13)
        })
        cy += lines.length * 13
      })
      cy += 4
    }

    // Formations (wrap : le hint réel est une liste « Nom (Organisme) · … »)
    if (prep.hintLines.length) {
      setText(F.sans, 'normal', 9, GREEN)
      prep.hintLines.forEach((ln, i) => {
        doc.text(ln, MARGIN + CARD_PAD, cy + 6 + i * 13)
      })
    }

    y = top + prep.height + 14
  }

  y += 10

  /* ---------------------- Plan d'action 90 jours ------------------- */

  const plan: ActionPlanWeek[] = payload.actionPlan ?? buildActionPlan(payload.metiers)
  if (plan.length) {
    ensure(70)
    eyebrow("Votre plan d'action", ORANGE)
    sectionTitle('Vos 90 prochains jours')
    para('Deux semaines à la fois, votre projet pousse. Cochez au fil de votre avancée.', {
      size: 9.5,
      color: MUTED,
      gap: 12,
    })

    for (const [wi, week] of plan.entries()) {
      // Hauteur du bloc phase (insécable)
      setText(F.sans, 'normal', 9.5, INK)
      const actionLines = week.actions.map(
        (a) => doc.splitTextToSize(a.label, contentW - 24) as string[],
      )
      const blockH = 34 + actionLines.reduce((acc, l) => acc + l.length * 13 + 5, 0)
      ensure(blockH + 8)

      setText(F.sans, 'bold', 8, GREEN)
      doc.setCharSpace(0.8)
      doc.text(week.weekRange.toUpperCase(), MARGIN, y)
      doc.setCharSpace(0)
      y += 13
      setText(F.display, 'bold', 12, NIGHT)
      doc.text(week.focus.toUpperCase(), MARGIN, y + 2)
      y += 19

      setText(F.sans, 'normal', 9.5, INK)
      for (const lines of actionLines) {
        // case à cocher
        doc.setDrawColor(...GREEN)
        doc.setLineWidth(1.1)
        doc.roundedRect(MARGIN + 1, y - 7.5, 9, 9, 2.5, 2.5, 'S')
        lines.forEach((ln, i) => {
          doc.text(ln, MARGIN + 18, y + i * 13)
        })
        y += lines.length * 13 + 5
      }

      if (wi < plan.length - 1) {
        doc.setDrawColor(...LINE)
        doc.setLineWidth(0.8)
        doc.setLineDashPattern([2, 3], 0)
        doc.line(MARGIN, y + 2, MARGIN + contentW, y + 2)
        doc.setLineDashPattern([], 0)
        y += 16
      }
    }
  }

  /* ------------------------- Mot de la fin ------------------------- */

  ensure(46)
  y += 14
  doc.setFillColor(...SOFT)
  doc.roundedRect(MARGIN, y - 12, contentW, 34, 8, 8, 'F')
  setText(F.sans, 'normal', 9, INK)
  doc.text(
    'Ces résultats sont une base de réflexion, pas une prescription. Prenez le temps — une',
    MARGIN + 14,
    y + 2,
  )
  doc.text("reconversion réussie, c'est d'abord un chemin qui vous ressemble.", MARGIN + 14, y + 14)

  /* ------------------- Pied de page (toutes pages) ------------------ */

  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    doc.setDrawColor(...LINE)
    doc.setLineWidth(0.8)
    doc.line(MARGIN, pageH - 38, pageW - MARGIN, pageH - 38)
    setText(F.sans, 'normal', 7.5, MUTED)
    doc.text('OYA — métiers de la transition alimentaire', MARGIN, pageH - 24)
    doc.text(`${p} / ${pages}`, pageW - MARGIN, pageH - 24, { align: 'right' })
  }

  return doc
}

export const downloadResultsPdf = async (payload: ResultsPayload): Promise<void> => {
  const doc = await buildResultsPdf(payload)
  doc.save('oya-resultats.pdf')
}
