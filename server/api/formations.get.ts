/**
 * GET /api/formations — catalogue des formations OYA.
 *
 * Source de vérité : table Airtable `Formations`, lue **côté serveur** (la clé
 * API ne fuit jamais au navigateur). Si aucune clé n'est configurée (démo
 * locale), on renvoie le repli statique `STATIC_FORMATIONS`.
 *
 * NB : route serveur — disponible en `nuxt dev` (POC démontré en local).
 */
import { defineEventHandler } from 'h3'
import { STATIC_FORMATIONS, type Formation } from '~/services/formations'

const TABLE_ID = 'tblDm4GuHCS72xTeN' // table Formations

export default defineEventHandler(async (): Promise<{ formations: Formation[] }> => {
  const config = useRuntimeConfig()
  const apiKey = config.airtableApiKey
  const baseId = config.airtableBaseId

  // Pas de clé (démo locale) → repli statique.
  if (!apiKey) {
    return { formations: STATIC_FORMATIONS }
  }

  try {
    // Lecture Airtable idempotente → retry réseau/timeout/5xx (RETRY_READ)
    // avant de retomber sur le repli statique du catch.
    const res = await fetchWithRetry<{
      records: Array<{ id: string; fields: Record<string, unknown> }>
    }>(
      `https://api.airtable.com/v0/${baseId}/${TABLE_ID}`,
      { headers: { Authorization: `Bearer ${apiKey}` }, timeout: 8000 },
      RETRY_READ,
    )
    const formations: Formation[] = res.records.map((r) => {
      const f = r.fields
      return {
        id: r.id,
        nom: String(f.nom_formation ?? ''),
        organisme: String(f.organisme ?? ''),
        format: String(f.format ?? ''),
        duree: String(f.duree ?? ''),
        niveau: typeof f.niveau_vise === 'number' ? f.niveau_vise : null,
        description: String(f.description ?? ''),
        lien: String(f.lien ?? ''),
      }
    })
    return { formations: formations.length ? formations : STATIC_FORMATIONS }
  } catch {
    // En cas d'erreur réseau / permissions → repli statique (jamais d'écran vide).
    return { formations: STATIC_FORMATIONS }
  }
})
