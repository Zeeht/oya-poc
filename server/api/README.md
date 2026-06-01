# server/api — proxies vers n8n

Trois routes côté serveur Nitro qui relayent vers les webhooks n8n. Le navigateur appelle ces routes — jamais directement n8n. Bénéfices :

1. **Aucun secret côté client** — `n8nWebhookBaseUrl` est dans `runtimeConfig` privé.
2. **Validation Zod côté serveur** — on ne fait pas confiance au payload même si le client validait déjà.
3. **CORS contrôlé** — les CORS n8n peuvent rester strictes côté VPS.
4. **Mode mock sans n8n** — `NUXT_PUBLIC_USE_N8N_MOCKS=true` court-circuite l'appel réseau et retourne des fixtures, pratique pour tester E2E sans avoir n8n branché.

| Route | Méthode | Mappe vers | Schéma | Mock |
|---|---|---|---|---|
| `submit.post.ts` | POST | n8n WF2 `/oya/submit` | `submitPayloadSchema` | token UUID v4 |
| `results.get.ts` | GET | n8n WF3 `/oya/results?token=…` | `resultsPayloadSchema` | `_mocks/results.ts` |
| `purge.post.ts` | POST | n8n WF5 `/oya/purge` | `purgePayloadSchema` | `{ status: 'deleted' }` |

Les workflows W1 (build-time) et W4 (atterrissage email) ne nécessitent pas de proxy front : W1 est consommé par le build Nuxt, W4 redirige vers `/merci` côté serveur n8n.
