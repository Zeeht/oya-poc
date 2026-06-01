/**
 * useQuestionnaire — logique de navigation, validation et transitions.
 *
 * Pure : tous les inputs sont passés explicitement (questions + answers
 * setter). Pas de side effects (pas de localStorage ici, pas de fetch).
 * → testable unitairement (cf. `tests/useQuestionnaire.spec.ts`).
 */
import { computed, ref, type Ref } from 'vue'
import type { AnswerValue, AnswersMap, Question } from '~/types'

interface UseQuestionnaireParams {
  questions: Question[]
  answers: Ref<AnswersMap>
  setAnswer: (id: number, value: AnswerValue) => void
}

export type SlideDir = 'forward' | 'back'

export interface TransitionState {
  message: string
  /** Si true, on quitte le questionnaire à la fin de la transition (vers E4) */
  terminal: boolean
}

/**
 * Vérifie qu'une réponse satisfait les contraintes de la question :
 * - single → une option choisie
 * - multi  → entre `minSelect` (défaut 1) et `maxSelect` (défaut ∞)
 */
export const isAnswerValid = (q: Question, value: AnswerValue | undefined): boolean => {
  if (value === undefined || value === null) return false
  if (q.type === 'single') return typeof value === 'string' && value.length > 0
  if (q.type === 'multi') {
    if (!Array.isArray(value)) return false
    const min = q.minSelect ?? 1
    if (value.length < min) return false
    if (q.maxSelect !== undefined && value.length > q.maxSelect) return false
    return true
  }
  if (q.type === 'scale') return typeof value === 'number'
  return false
}

/**
 * Toggle d'une option dans une question multi, en respectant l'exclusivité.
 * Sortie : la nouvelle valeur (tableau d'ids) à passer à `setAnswer`.
 */
export const toggleMultiOption = (
  q: Question,
  current: string[],
  optionId: string,
): string[] => {
  const opt = q.options.find((o) => o.id === optionId)
  if (!opt) return current

  const set = new Set(current)

  if (set.has(optionId)) {
    set.delete(optionId)
    return [...set]
  }

  // Cas exclusif : l'option clear toutes les autres
  if (opt.exclusive) return [optionId]

  // Sinon : on retire les exclusives en cours et on ajoute (si pas cap atteint)
  const exclusiveIds = q.options.filter((o) => o.exclusive).map((o) => o.id)
  exclusiveIds.forEach((id) => set.delete(id))

  if (q.maxSelect !== undefined && set.size >= q.maxSelect) return current

  set.add(optionId)
  return [...set]
}

export const useQuestionnaire = ({ questions, answers, setAnswer }: UseQuestionnaireParams) => {
  const idx = ref(0)
  const slideDir = ref<SlideDir>('forward')
  const transition = ref<TransitionState | null>(null)

  const total = computed(() => questions.length)
  const currentQuestion = computed<Question>(() => {
    const q = questions[idx.value]
    if (!q) throw new Error(`Question index ${idx.value} hors bornes`)
    return q
  })
  const currentValue = computed<AnswerValue | undefined>(
    () => answers.value[currentQuestion.value.id],
  )
  const isAnswered = computed(() => isAnswerValid(currentQuestion.value, currentValue.value))
  const isLast = computed(() => idx.value === total.value - 1)
  const progress = computed(() => (idx.value + (isAnswered.value ? 0.5 : 0)) / total.value)

  /** Met à jour la réponse de la question courante. */
  const setCurrentAnswer = (v: AnswerValue): void => setAnswer(currentQuestion.value.id, v)

  /** Toggle d'une option en multi, ou set en single. */
  const toggleOption = (optionId: string): void => {
    const q = currentQuestion.value
    if (q.type === 'single') {
      setCurrentAnswer(optionId)
      return
    }
    if (q.type === 'multi') {
      const current = (currentValue.value as string[] | undefined) ?? []
      setCurrentAnswer(toggleMultiOption(q, current, optionId))
    }
  }

  /** Avance d'une question (ou déclenche une transition + flag terminal). */
  const goNext = (): { transitioning: boolean; terminal: boolean } => {
    if (!isAnswered.value) return { transitioning: false, terminal: false }
    if (isLast.value) {
      transition.value = { message: 'Analyse en cours…', terminal: true }
      return { transitioning: true, terminal: true }
    }
    const t = currentQuestion.value.transitionAfter
    if (t) {
      transition.value = { message: t, terminal: false }
      return { transitioning: true, terminal: false }
    }
    slideDir.value = 'forward'
    idx.value += 1
    return { transitioning: false, terminal: false }
  }

  /** Recul d'une question (ou retour au consentement si on est à la première). */
  const goPrev = (): { atFirst: boolean } => {
    if (idx.value === 0) return { atFirst: true }
    slideDir.value = 'back'
    idx.value -= 1
    return { atFirst: false }
  }

  /**
   * Appelé après l'animation overlay ; passe à la question suivante (ou
   * remonte le flag terminal pour redirection externe).
   */
  const onTransitionDone = (): { terminal: boolean } => {
    const isTerminal = transition.value?.terminal === true
    if (!isTerminal) {
      slideDir.value = 'forward'
      idx.value += 1
    }
    transition.value = null
    return { terminal: isTerminal }
  }

  return {
    idx,
    total,
    currentQuestion,
    currentValue,
    isAnswered,
    isLast,
    progress,
    slideDir,
    transition,
    setCurrentAnswer,
    toggleOption,
    goNext,
    goPrev,
    onTransitionDone,
  }
}
