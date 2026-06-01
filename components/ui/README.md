# components/ui — primitives hand-drawn

Vocabulaire visuel de la charte OYA. Réutilisables dans tout le repo. Aucun de ces composants n'a de logique métier — tout est rendering pur.

| Composant | Rôle | Référence bundle |
|---|---|---|
| `Frame.vue` | fond hand-drawn cubic-bezier wobbly (4 variantes), s'utilise en arrière-plan absolu | `components.jsx` §1 |
| `Progress.vue` | rail de progression crayon + ink-pool tip | `components.jsx` §2 |
| `SproutLoader.vue` | graine qui pousse (loader, pas spinner) | `components.jsx` §3 |
| `ScoreRing.vue` | anneau de score hand-drawn (4 arcs vides + arc rempli) | `components.jsx` §4 |
| `HandCheck.vue` | case à cocher dans cercle wobbly | `components.jsx` §5 |
| `HandRadio.vue` | radio dans cercle wobbly | `components.jsx` §5 |
| `accents/LeafAccent.vue` | ornement feuille | `components.jsx` §6 |
| `accents/SunAccent.vue` | ornement soleil | `components.jsx` §6 |
| `accents/SeedAccent.vue` | ornement graine | `components.jsx` §6 |
| `CircledWord.vue` | highlighter ellipse pour mot-clé dans titre | `components.jsx` §7 |
| `Squiggle.vue` | underline ondulé sous un titre | `components.jsx` §8 |
| `ArrowRight.vue` / `ArrowLeft.vue` | flèches 2-strokes hand-drawn | `components.jsx` §9 |
| `HandButton.vue` | bouton pill 4 variants (primary/secondary/dark/ghost) × 3 tailles | `components.jsx` §10 |
| `Eyebrow.vue` | label uppercase au-dessus des titres | `components.jsx` §11 |
| `Display.vue` | heading display Fredoka uppercase | `components.jsx` §11 |
| `UiIcon.vue` | pictogramme line-art du registry `utils/icons.ts` | dérivé de `questions-data.jsx` |

## Conventions

- Aucune valeur de design hardcodée — tout vient de `tokens.css` via `var(--...)` ou tokens Tailwind.
- Aucun composant ne fait > 200 lignes. Si ça déborde → extraire ou découper.
- Chaque composant a une JSDoc en tête de `<script setup>` qui pointe vers la section correspondante du bundle source.
- Tous les SVG ont `aria-hidden="true"` (décoratifs). Pour les rendre lisibles aux screenreaders, le composant parent doit fournir un label ou un texte adjacent.
