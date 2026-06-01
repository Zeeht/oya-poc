/**
 * useAnswers — état des réponses au questionnaire.
 *
 * Persiste automatiquement dans `localStorage` (clé `oya_answers_v1`) pour
 * que « Sauvegarder et quitter » fonctionne et que les rechargements ne
 * fassent pas perdre la progression.
 *
 * NB : Ce composable ne sait rien de la validation min/max — c'est le rôle de
 * `useQuestionnaire`. Ici on stocke seulement.
 */
import { ref, watch } from 'vue'
import type { AnswerValue, AnswersMap } from '~/types'

const STORAGE_KEY = 'oya_answers_v1'

const readStorage = (): AnswersMap => {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AnswersMap) : {}
  } catch {
    return {}
  }
}

const writeStorage = (a: AnswersMap): void => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(a))
  } catch {
    // localStorage peut être désactivé / plein — on échoue silencieusement,
    // la session courante reste fonctionnelle en mémoire.
  }
}

export const useAnswers = () => {
  const answers = ref<AnswersMap>(readStorage())

  watch(answers, (next) => writeStorage(next), { deep: true })

  const setAnswer = (questionId: number, value: AnswerValue): void => {
    answers.value = { ...answers.value, [questionId]: value }
  }

  const getAnswer = (questionId: number): AnswerValue | undefined => answers.value[questionId]

  const clearAll = (): void => {
    answers.value = {}
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY)
      } catch {
        // ignore
      }
    }
  }

  return { answers, setAnswer, getAnswer, clearAll }
}
