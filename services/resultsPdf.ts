/**
 * Génération du PDF des résultats côté client (jsPDF).
 *
 * Pourquoi jsPDF et pas window.print() : l'impression navigateur freezait
 * (cf. Journal §14). Ici on construit le fichier en mémoire et on le télécharge
 * directement — aucune boîte d'impression, aucun blocage.
 *
 * Dépendance : `jspdf` (à installer : `npm install jspdf`). Import dynamique
 * → chargé uniquement au clic, côté client, et code-splitté.
 */
import type { ResultsPayload } from '~/types'

const MARGIN = 48
const LINE = 16

export const downloadResultsPdf = async (payload: ResultsPayload): Promise<void> => {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const contentW = pageW - MARGIN * 2
  let y = MARGIN

  const ensure = (needed: number) => {
    if (y + needed > pageH - MARGIN) {
      doc.addPage()
      y = MARGIN
    }
  }

  const write = (
    text: string,
    opts: { size?: number; style?: 'normal' | 'bold'; color?: [number, number, number]; gap?: number } = {},
  ) => {
    const { size = 11, style = 'normal', color = [66, 66, 66], gap = 4 } = opts
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
    doc.setTextColor(color[0], color[1], color[2])
    const lines = doc.splitTextToSize(text, contentW) as string[]
    for (const ln of lines) {
      ensure(LINE)
      doc.text(ln, MARGIN, y)
      y += LINE
    }
    y += gap
  }

  const NIGHT: [number, number, number] = [42, 58, 71]
  const ORANGE: [number, number, number] = [246, 162, 14]
  const GREEN: [number, number, number] = [63, 136, 107]
  const MUTED: [number, number, number] = [120, 120, 120]

  // En-tête
  write('OYA — Vos résultats', { size: 20, style: 'bold', color: NIGHT, gap: 2 })
  let dateStr = ''
  try {
    dateStr = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(payload.generatedAt))
  } catch {
    dateStr = ''
  }
  write(`Diagnostic d'orientation vers les métiers de la transition alimentaire${dateStr ? ' · ' + dateStr : ''}`, {
    size: 10,
    color: MUTED,
    gap: 14,
  })

  // Métiers
  payload.metiers.forEach((m) => {
    ensure(60)
    write(`N°${m.rank} — ${m.title}  (${m.score} %)`, { size: 13, style: 'bold', color: ORANGE, gap: 2 })
    write(`${m.family} · ${m.market.label}`, { size: 10, color: MUTED, gap: 6 })
    if (m.description) write(m.description, { size: 11, color: NIGHT, gap: 6 })
    if (m.strengths?.length) write(`Vos points forts : ${m.strengths.join(' · ')}`, { size: 10, color: GREEN, gap: 4 })
    if (m.gaps?.length) write(`À développer : ${m.gaps.join(' · ')}`, { size: 10, color: MUTED, gap: 4 })
    if (m.formationsHint) write(`Formations OYA : ${m.formationsHint}`, { size: 10, color: GREEN, gap: 12 })
    else y += 8
  })

  // Pied de page
  ensure(40)
  write(
    'Ces résultats sont une base de réflexion, pas une prescription. OYA — métiers de la transition alimentaire.',
    { size: 9, color: MUTED },
  )

  doc.save('oya-resultats.pdf')
}
