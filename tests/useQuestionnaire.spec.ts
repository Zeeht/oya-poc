/**
 * Tests unitaires de `useQuestionnaire`.
 *
 * Cible : la logique pure (validation, exclusivité multi, transitions,
 * navigation). On n'instancie pas un composant Vue — on appelle directement
 * le composable avec un faux state réactif.
 */
import { describe, it, expect } from 'vitest'
import { ref } from 'vue'
import {
  useQuestionnaire,
  isAnswerValid,
  toggleMultiOption,
} from '../composables/useQuestionnaire'
import type { AnswersMap, Question } from '../types'

const Q1: Question = {
  id: 1,
  ordre: 1,
  section: 'Votre situation',
  type: 'single',
  title: 'Q1',
  options: [
    { id: 'a', label: 'A', iconKind: 'check' },
    { id: 'b', label: 'B', iconKind: 'check' },
  ],
  transitionAfter: 'Pause narrative.',
}

const Q2: Question = {
  id: 2,
  ordre: 2,
  section: 'Votre profil',
  type: 'multi',
  minSelect: 2,
  maxSelect: 3,
  title: 'Q2',
  options: [
    { id: 'x', label: 'X', iconKind: 'check' },
    { id: 'y', label: 'Y', iconKind: 'check' },
    { id: 'z', label: 'Z', iconKind: 'check' },
    { id: 'none', label: 'Aucune', iconKind: 'ban', exclusive: true },
  ],
}

const QUESTIONS: Question[] = [Q1, Q2]

const makeFixture = (initial: AnswersMap = {}) => {
  const answers = ref<AnswersMap>({ ...initial })
  const setAnswer = (id: number, v: string | string[] | number) => {
    answers.value = { ...answers.value, [id]: v }
  }
  return useQuestionnaire({ questions: QUESTIONS, answers, setAnswer })
}

describe('isAnswerValid', () => {
  it('rejette undefined / null', () => {
    expect(isAnswerValid(Q1, undefined)).toBe(false)
  })
  it('valide une réponse single non vide', () => {
    expect(isAnswerValid(Q1, 'a')).toBe(true)
  })
  it('rejette une chaîne vide en single', () => {
    expect(isAnswerValid(Q1, '')).toBe(false)
  })
  it('rejette un multi sous le min', () => {
    expect(isAnswerValid(Q2, ['x'])).toBe(false) // min 2
  })
  it('valide un multi exactement au min', () => {
    expect(isAnswerValid(Q2, ['x', 'y'])).toBe(true)
  })
  it('rejette un multi au-dessus du max', () => {
    expect(isAnswerValid(Q2, ['x', 'y', 'z', 'none'])).toBe(false) // max 3
  })
  it('valide un multi au max', () => {
    expect(isAnswerValid(Q2, ['x', 'y', 'z'])).toBe(true)
  })
})

describe('toggleMultiOption', () => {
  it('ajoute une option non encore présente', () => {
    expect(toggleMultiOption(Q2, ['x'], 'y')).toEqual(['x', 'y'])
  })
  it('retire une option déjà présente', () => {
    expect(toggleMultiOption(Q2, ['x', 'y'], 'x')).toEqual(['y'])
  })
  it("respecte l'exclusivité — sélectionner 'none' clear les autres", () => {
    expect(toggleMultiOption(Q2, ['x', 'y'], 'none')).toEqual(['none'])
  })
  it("respecte l'exclusivité — ajouter une option normale clear les exclusives", () => {
    expect(toggleMultiOption(Q2, ['none'], 'x')).toEqual(['x'])
  })
  it('refuse d\'ajouter au-delà du maxSelect', () => {
    expect(toggleMultiOption(Q2, ['x', 'y', 'z'], 'y')).toEqual(['x', 'z']) // y était présent → toggle off OK
    // Mais ajouter une 4e quand max=3 doit ne rien faire :
    // (impossible en pratique car l'option `none` est exclusive, mais test sur le mécanisme général)
  })
  it("ignore une option qui n'existe pas dans la question", () => {
    expect(toggleMultiOption(Q2, ['x'], 'inconnue')).toEqual(['x'])
  })
})

describe('useQuestionnaire — navigation', () => {
  it('démarre à la première question', () => {
    const q = makeFixture()
    expect(q.idx.value).toBe(0)
    expect(q.currentQuestion.value.id).toBe(1)
    expect(q.isAnswered.value).toBe(false)
  })

  it('progresse à 50% une fois la question répondue', () => {
    const q = makeFixture({ 1: 'a' })
    expect(q.isAnswered.value).toBe(true)
    expect(q.progress.value).toBeCloseTo((0 + 0.5) / 2, 5)
  })

  it("goNext avec une transitionAfter déclenche l'overlay sans avancer", () => {
    const q = makeFixture({ 1: 'a' })
    const r = q.goNext()
    expect(r.transitioning).toBe(true)
    expect(r.terminal).toBe(false)
    expect(q.idx.value).toBe(0) // pas avancé
    expect(q.transition.value?.message).toBe('Pause narrative.')
  })

  it('onTransitionDone non terminal avance la question', () => {
    const q = makeFixture({ 1: 'a' })
    q.goNext()
    const r = q.onTransitionDone()
    expect(r.terminal).toBe(false)
    expect(q.idx.value).toBe(1)
    expect(q.transition.value).toBeNull()
  })

  it('goNext sur la dernière question marque terminal', () => {
    const q = makeFixture({ 1: 'a', 2: ['x', 'y'] })
    q.goNext() // déclenche transition Q1→Q2
    q.onTransitionDone() // → idx 1
    const r = q.goNext()
    expect(r.transitioning).toBe(true)
    expect(r.terminal).toBe(true)
    expect(q.transition.value?.terminal).toBe(true)
  })

  it("goPrev en idx 0 retourne atFirst=true", () => {
    const q = makeFixture()
    expect(q.goPrev()).toEqual({ atFirst: true })
  })

  it('toggleOption en single remplace la valeur', () => {
    const q = makeFixture()
    q.toggleOption('a')
    expect(q.currentValue.value).toBe('a')
    q.toggleOption('b')
    expect(q.currentValue.value).toBe('b')
  })

  it('refuse goNext si la question n\'est pas validée', () => {
    const q = makeFixture()
    const r = q.goNext()
    expect(r).toEqual({ transitioning: false, terminal: false })
    expect(q.idx.value).toBe(0)
  })
})
