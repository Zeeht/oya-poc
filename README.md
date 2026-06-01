# OYA — POC Diagnostic Métiers (Nuxt 3 SSG)

Outil de diagnostic d'orientation vers les métiers de la transition alimentaire « de la fourche à la fourchette ». POC servant à la fois de produit d'appel OYA et de support de validation du titre RNCP40677 (BC03 + BC04).

## TL;DR

```bash
npm install
cp .env.example .env       # remplir si besoin (défauts OK pour mocks locaux)
npm run dev                # http://localhost:3000

# Dans un autre terminal pour les workflows réels :
npx n8n                    # http://localhost:5678
```

Sans n8n branché, mets `NUXT_PUBLIC_USE_N8N_MOCKS=true` dans `.env` (déjà la valeur par défaut) pour que les routes `server/api/` répondent avec des fixtures locales — le parcours E1 → E5 est testable en isolation.

## Stack

| Couche | Outil | Rôle |
|---|---|---|
| Frontend | Nuxt 3 SSG | Vue statique pré-rendue, pas de runtime serveur en prod |
| Hébergement | Vercel | SSG + previews + deploy hook Airtable |
| Source de vérité données | Airtable `appxHIL8PRtrHEbD9` | 7 tables, lue au build time |
| Orchestration | n8n self-hosted | 7 workflows (webhooks + crons) |
| LLM | Claude Haiku 4.5 (via n8n) | Narration uniquement, jamais scoring |
| Email | SMTP via n8n | Confirmation opt-in, résultats, relances |
| Monitoring | Sentry + table `Errors` Airtable | POC-friendly |

Outils explicitement écartés : Softr, Bubble, Webflow, Framer, Visily, Make, Zapier, Brevo.

## Architecture du repo

```
oya-poc/
├─ assets/css/tokens.css     ← source unique des design tokens
├─ components/
│  ├─ ui/                    ← primitives hand-drawn (HandButton, Frame, …)
│  ├─ motion/                ← Reveal, CountUp, HeroCarousel
│  ├─ landing/               ← sections E1
│  ├─ consent/               ← sections E2
│  ├─ questionnaire/         ← sections E3
│  ├─ loading/               ← sections E4
│  └─ results/               ← sections E5
├─ composables/              ← logique réutilisable (use*)
├─ services/                 ← couche d'accès n8n / Airtable / schemas Zod
├─ types/                    ← interfaces partagées (Job, Skill, Persona, …)
├─ utils/                    ← helpers purs
├─ pages/                    ← routes Nuxt (5 écrans + annexes)
├─ server/api/               ← proxies vers n8n (avec mocks locaux)
├─ tests/                    ← Vitest sur composables critiques
├─ tailwind.config.ts
└─ nuxt.config.ts
```

## Règles de code (non négociables)

Voir le README handoff (`oya-prototype/README.md`, section 4). En résumé :

- **TypeScript strict** + `noUncheckedIndexedAccess` ; `any` interdit sauf justification commentée
- **Aucun composant > 200 lignes** — sinon découper en sous-composants ou extraire un composable
- **Aucune valeur de design hardcodée** — tout passe par `tokens.css` puis Tailwind
- **Aucun appel direct Airtable depuis le navigateur** — tout transite par `server/api/` qui relaie vers n8n
- **Aucun secret côté client** — `runtimeConfig.private` uniquement
- **Validation Zod** côté client ET côté serveur (`services/schemas.ts`)
- **Tests unitaires** sur la logique critique (`useQuestionnaire`, `useConsent`, schemas)

## Scripts

```bash
npm run dev          # dev server (HMR + devtools)
npm run build        # build SSG dans .output/
npm run generate     # alias build pour preset static
npm run preview      # serve le build pour QA local
npm run lint         # ESLint
npm run lint:fix     # ESLint --fix
npm run format       # Prettier
npm run type-check   # vue-tsc
npm test             # Vitest (run-once)
npm run test:watch   # Vitest watch
```

## Workflows n8n attendus

Le front consomme 5 endpoints n8n (les 2 autres workflows sont des crons côté n8n). Specs complètes : [Notion — Workflows n8n](https://www.notion.so/351f7b57e75e814daf1ce8a983743ff3).

| Workflow | Méthode | Path | Appelé par |
|---|---|---|---|
| WF1 GET questions | GET | `/oya/questions` | Build Vercel (prerender) |
| WF2 POST submit | POST | `/oya/submit` | Front fin questionnaire |
| WF3 GET results | GET | `/oya/results?token=…` | Front page résultats |
| WF4 GET confirm opt-in | GET | `/oya/confirm?token=…` | Lien email (redirige vers `/merci`) |
| WF5 POST purge | POST | `/oya/purge` | Front (lien droit à l'oubli) |

Le front les appelle via `server/api/` (jamais depuis le navigateur) :
- `POST /api/submit` → relaie WF2
- `GET /api/results?token=…` → relaie WF3
- `POST /api/purge` → relaie WF5

## Mode mock (sans n8n)

`NUXT_PUBLIC_USE_N8N_MOCKS=true` → les routes `server/api/` répondent avec des fixtures locales (cf. `server/api/_mocks/`). Permet de naviguer E1 → E5 sans avoir n8n lancé. À désactiver dès qu'on câble les vrais workflows.

## Comment Boris met à jour le contenu

- **Questions du questionnaire** : table `Questions` Airtable. Une fois sauvegardée, Vercel reçoit un deploy hook (à configurer Phase 3 fin) → rebuild → nouvelles questions en ligne en quelques minutes.
- **Métiers / compétences / mappings** : tables `Jobs`, `Skills`, `JobSkills`. Même mécanisme de rebuild.
- **Personas / scoring** : la formule 40/40/20 vit dans n8n, pas dans le front.

## Dette technique connue

- **Typographie Aller Display** — la charte impose Aller Display (non hébergée Google Fonts). On utilise **Fredoka** comme substitut visuellement compatible (humanist sans rounded). Dette à lever quand la licence sera achetée. Référence : [`oya-prototype/project/colors_and_type.css`](../project/colors_and_type.css#L11-L14).
- **Variantes cream** — deux tons cream coexistaient dans le bundle (`#FFFCF6` et `#FBF6EC`). On a tranché sur `#FFFCF6` comme `--oya-bg-cream` ; le second devient `--oya-bg-cream-deep` si besoin futur.

## Outil de génération du code

Ce repo a été généré dans **Cowork** (Claude desktop), au lieu de **Codex CLI** initialement prévu. Argument certif C23.3 inchangé : c'est toujours « pilotage d'outil IA pour générer un front Nuxt 3, aucune ligne écrite à la main ». La sous-page Notion C23.3 a été mise à jour pour refléter ce changement d'outil.

## Sources

- [README handoff Claude Design](../README.md)
- [Bundle prototype Claude Design](../project/)
- [Notion — Phase 3 Build](https://www.notion.so/34bf7b57e75e81229b44e547062170be)
- [Notion — Schéma ER + dictionnaire](https://www.notion.so/34cf7b57e75e8170ae54ce25445f7392)
- [Notion — Workflows n8n](https://www.notion.so/351f7b57e75e814daf1ce8a983743ff3)
