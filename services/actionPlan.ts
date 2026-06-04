/**
 * V2.1 — Plan d'action 90 jours, dérivation déterministe.
 *
 * Construit 6 phases de 2 semaines (≈ 90 jours) à partir du top 3 du
 * diagnostic : métiers, points forts, compétences à acquérir (`gaps`) et
 * piste formations (`formationsHint`). Zéro LLM, zéro réseau, zéro invention
 * (règle d'or : on ne cite que des données déjà présentes dans le payload).
 *
 * Utilisé comme fallback quand le payload ne contient pas `actionPlan`
 * (cas W3 actuel). Si W3 envoie un jour son propre plan, il prend le dessus
 * (cf. `pages/resultats.vue`).
 *
 * Ton (cf. oya-ux-writer) : vouvoiement, B1-B2, concret, non-genré,
 * pas de jargon, pas de formation inventée.
 */
import type { ActionPlanWeek, MetierResult } from '~/types'

/** « CHARGÉ·E DE PROJET… » → « chargé·e de projet… » (lisible en phrase). */
const inSentence = (title: string): string => title.toLocaleLowerCase('fr-FR').trim()

export const buildActionPlan = (
  metiers: readonly [MetierResult, MetierResult, MetierResult],
): ActionPlanWeek[] => {
  const [top, second] = metiers
  const t1 = inSentence(top.title)
  const t2 = inSentence(second.title)
  const gap1 = top.gaps[0]
  const gap2 = top.gaps[1]
  const strength1 = top.strengths[0]

  return [
    {
      weekRange: 'Semaines 1-2',
      focus: 'Explorer votre piste principale',
      actions: [
        { label: `Lisez 2 ou 3 témoignages de personnes qui exercent le métier de ${t1}.` },
        { label: 'Notez ce qui vous attire et ce qui vous freine dans ce métier.' },
        { label: `Gardez un œil sur votre piste n° 2 : ${t2}.` },
      ],
    },
    {
      weekRange: 'Semaines 3-4',
      focus: 'Rencontrer des professionnels',
      actions: [
        { label: 'Contactez 2 personnes qui font ce métier pour un échange de 30 minutes.' },
        { label: 'Préparez 5 questions concrètes : quotidien, salaire, accès au métier.' },
        { label: 'Notez ce que ces échanges changent (ou non) dans votre choix.' },
      ],
    },
    {
      weekRange: 'Semaines 5-6',
      focus: 'Repérer les formations utiles',
      actions: [
        gap1
          ? { label: `Cherchez une formation courte sur : ${gap1}.` }
          : { label: 'Listez les compétences qui vous manquent encore pour ce métier.' },
        ...(top.formationsHint
          ? [{ label: `Pour ce métier : ${top.formationsHint}.` }]
          : []),
        { label: 'Comparez 2 ou 3 formations : durée, lieu, prix, avis.' },
      ],
    },
    {
      weekRange: 'Semaines 7-8',
      focus: 'Tester le métier sur le terrain',
      actions: [
        {
          label:
            'Demandez une immersion de quelques jours en structure (dispositif gratuit via France Travail).',
        },
        { label: 'Ou proposez une journée de bénévolat dans une structure locale du secteur.' },
        { label: 'Après ce test : le quotidien du métier vous plaît-il vraiment ?' },
      ],
    },
    {
      weekRange: 'Semaines 9-10',
      focus: 'Consolider votre projet',
      actions: [
        gap2
          ? { label: `Continuez à vous former, par exemple sur : ${gap2}.` }
          : { label: 'Approfondissez la compétence qui vous semble la plus utile.' },
        ...(strength1
          ? [{ label: `Appuyez-vous sur votre point fort : ${strength1}.` }]
          : []),
        { label: 'Comparez vos 3 pistes : laquelle a le plus progressé depuis le début ?' },
      ],
    },
    {
      weekRange: 'Semaines 11-12',
      focus: 'Décider et lancer la suite',
      actions: [
        { label: 'Choisissez votre piste principale et fixez une date de démarrage.' },
        {
          label:
            'Renseignez-vous sur le financement : Compte Personnel de Formation (CPF), France Travail, votre région.',
        },
        { label: 'Parlez de votre projet à un proche — dire son projet, c’est déjà le lancer.' },
      ],
    },
  ]
}
