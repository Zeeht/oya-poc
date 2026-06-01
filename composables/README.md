# composables/ — logique réutilisable

Toute logique non-UI vit ici, pas dans les `.vue`. Règles :

- **Pas de DOM** dans les composables. Si tu as besoin d'observer un élément, expose un `ref` que le composant attache.
- **Pas de fetch direct dans les composants** — les composables encapsulent l'appel à `services/` ou aux routes `server/api/`.
- **Tous les composables sont purs autant que possible** — entrées explicites, sorties explicites. Ça les rend testables en isolation (cf. `tests/`).

| Composable | Rôle | Tests |
|---|---|---|
| `useReveal.ts` | IntersectionObserver one-shot + fallback iframe | indirect (via `<Reveal>`) |
| `useAnswers.ts` | état des réponses + persistance localStorage | optionnel |
| `useQuestionnaire.ts` | navigation, validation, transitions, exclusivité multi | ✅ obligatoire |
| `useConsent.ts` | 3 cases RGPD (2 obligatoires + 1 opt-in) | ✅ obligatoire |
| `useResults.ts` | fetch `/api/results` + parsing Zod + statuts métier (403/404/410) | optionnel |
