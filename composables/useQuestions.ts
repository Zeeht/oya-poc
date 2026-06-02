/**
 * useQuestions — récupère les questions depuis WF1 (`/api/questions`) et les
 * fusionne avec l'habillage local (iconKind, section, id d'option, exclusivité).
 *
 * Pourquoi : WF1 = source de vérité du CONTENU et de l'ORDRE (Décision B).
 * En faisant de l'ordre WF1 l'autorité, l'`option_index` envoyé à W1 au submit
 * est garanti aligné sur Airtable — ce qui lève le couplage d'ordre fragile
 * de la version « questions statiques » (cf. Journal de décision §14).
 *
 * Robustesse : en cas d'échec réseau / payload invalide / liste vide, on
 * retombe sur `QUESTIONS` statiques (fallback). Le parcours ne casse jamais.
 */
import type { Question, QuestionSection, QuestionType } from '~/types'
import { wf1QuestionsResponseSchema, type Wf1Question } from '~/services/schemas'
import { QUESTIONS } from '~/services/questions'

/**
 * Fusionne le contenu WF1 (ordre + titre + type + options ordonnées) avec
 * l'habillage local correspondant (même `ordre`). L'ordre des options vient
 * de WF1 ; id/iconKind/exclusive sont empruntés par POSITION à la question
 * locale (cosmétique). Les questions sans correspondance locale restent
 * affichables avec des valeurs par défaut.
 */
export const mergeQuestions = (wf1: Wf1Question[], local: Question[]): Question[] => {
  const localByOrdre = new Map(local.map((q) => [q.ordre, q]))

  return [...wf1]
    .sort((a, b) => a.ordre - b.ordre)
    .map((w) => {
      const base = localByOrdre.get(w.ordre)
      const options = w.options.map((o, i) => {
        const lo = base?.options[i]
        return {
          id: lo?.id ?? `q${w.ordre}-opt${i}`,
          label: o.label,
          iconKind: lo?.iconKind ?? 'dot',
          ...(lo?.exclusive ? { exclusive: true as const } : {}),
        }
      })

      const type = (['single', 'multi', 'scale'].includes(w.type)
        ? w.type
        : (base?.type ?? 'single')) as QuestionType

      return {
        id: base?.id ?? w.ordre,
        ordre: w.ordre,
        section: (base?.section ?? 'Votre situation') as QuestionSection,
        type,
        title: w.texte_question || base?.title || '',
        hint: base?.hint,
        minSelect: base?.minSelect,
        maxSelect: base?.maxSelect,
        options,
        transitionAfter: base?.transitionAfter,
      } satisfies Question
    })
}

/**
 * Charge les questions : WF1 d'abord, fallback statique sinon.
 * Ne rejette jamais — renvoie toujours un `Question[]` exploitable.
 */
export const loadQuestions = async (): Promise<Question[]> => {
  try {
    const res = await $fetch<unknown>('/api/questions')
    const parsed = wf1QuestionsResponseSchema.safeParse(res)
    if (!parsed.success || parsed.data.questions.length === 0) return QUESTIONS
    return mergeQuestions(parsed.data.questions, QUESTIONS)
  } catch {
    return QUESTIONS
  }
}
