/**
 * OYA — Nuxt 3 SSG configuration.
 *
 * Stratégie d'hébergement : SSG via Vercel. Les contenus statiques (questions,
 * métiers, compétences) sont fetchés au build time depuis Airtable via le
 * webhook n8n WF1 ; le navigateur n'appelle jamais Airtable directement.
 * Les écritures (submit, results, purge) passent par les routes server/api/
 * qui relayent vers n8n — la clé API et l'URL des webhooks privés ne fuient
 * jamais dans le bundle client (cf. règle 4.5 du README handoff).
 */
export default defineNuxtConfig({
  compatibilityDate: '2025-05-01',
  devtools: { enabled: true },
  ssr: true,
  // Preset Nitro :
  //  - défaut `static` (pré-rendu complet, démo locale, historique POC) ;
  //  - sur Vercel, `NITRO_PRESET=vercel` (env projet) active le runtime
  //    serverless pour que les routes server/api/* (submit, results, admin)
  //    fonctionnent en prod et relaient vers n8n via tunnel (décision
  //    déploiement jury 05/06/2026 — CE23.1).
  nitro: {
    preset: process.env.NITRO_PRESET ?? 'static',
  },

  modules: ['@nuxtjs/tailwindcss'],

  // Inline la CSS des composants dans le HTML (supprime les petites requêtes
  // CSS bloquantes au rendu — perf CE23.2).
  features: {
    inlineStyles: true,
  },

  css: ['~/assets/css/tokens.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'OYA — Et si votre prochain métier nourrissait le monde ?',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            "OYA — Outil de diagnostic d'orientation vers les métiers de la transition alimentaire. 15 questions, 6 minutes, recommandations personnalisées.",
        },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/assets/logo.png' },
        // Webfonts (Poppins charte + Fredoka substitut Aller Display — voir
        // README projet, section « Dette typographique »)
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        // Chargement non bloquant (perf CE23.2) : la CSS fonts est préchargée
        // puis appliquée en async (media print -> all). display=swap évite le FOIT.
        {
          rel: 'preload',
          as: 'style',
          href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Fredoka:wght@400;500;600;700&display=swap',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Fredoka:wght@400;500;600;700&display=swap',
          media: 'print',
          onload: "this.media='all'",
        },
      ],
    },
  },

  // Variables exposées au runtime. Les valeurs publiques sont visibles dans
  // le bundle client ; les privées restent côté serveur (server/api/).
  runtimeConfig: {
    // Privé — n8n webhook base URL côté serveur (proxies server/api/).
    n8nWebhookBaseUrl: process.env.N8N_WEBHOOK_BASE_URL ?? '',
    // Privé — Airtable n'est utilisé qu'au build time (pré-rendu).
    airtableApiKey: process.env.AIRTABLE_API_KEY ?? '',
    airtableBaseId: process.env.AIRTABLE_BASE_ID ?? 'appxHIL8PRtrHEbD9',
    // Privé — clé d'accès au dashboard admin Boris (V4). Fail-closed :
    // si vide, /api/admin/metrics renvoie toujours 403.
    adminKey: process.env.ADMIN_KEY ?? '',

    public: {
      // Public — basename pour les liens emails (inclut le token).
      frontBaseUrl: process.env.NUXT_PUBLIC_FRONT_BASE_URL ?? 'http://localhost:3000',
      // Active les mocks server/api/ quand n8n n'est pas branché.
      useN8nMocks: process.env.NUXT_PUBLIC_USE_N8N_MOCKS === 'true',
    },
  },

  typescript: {
    strict: true,
    typeCheck: false, // exécuté via `npm run type-check` séparément
  },

  components: [
    {
      path: '~/components',
      pathPrefix: false,
    },
  ],
})
