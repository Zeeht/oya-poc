/**
 * UUID v4 sans dépendance externe (POC-friendly, suffit pour `id_session`).
 * Pour la génération de tokens sécurisés (opt-in 24h), c'est n8n qui le fait
 * côté serveur — ce helper est uniquement pour identifier la session côté
 * client de manière stable entre rechargements (cf. `useAnswers.ts`).
 */
export const uuidv4 = (): string => {
  // Préfère crypto.randomUUID quand dispo (navigateurs récents + Node 19+)
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }
  // Fallback RFC 4122 v4 — suffisant pour un identifiant POC
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0
    const v = ch === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}
