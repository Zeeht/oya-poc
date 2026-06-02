/**
 * Dérive l'`iconKind` d'affichage à partir du `family` (= bloc Airtable).
 *
 * W3 n'envoie pas d'icône (donnée de présentation, pas de scoring) : le front
 * la déduit ici de manière déterministe. Mapping des 8 blocs Airtable vers les
 * 5 icônes disponibles (`MetierIconKind`). Tout bloc inconnu → 'project'.
 */
import type { MetierIconKind } from '~/types'

const FAMILY_TO_ICON: Record<string, MetierIconKind> = {
  'Production agricole': 'field',
  'Transformation agroalimentaire & industries': 'kitchen',
  'Logistique, distribution & circuits courts': 'logistic',
  'Restauration & métiers de bouche': 'kitchen',
  'Nutrition, santé & consommation': 'network',
  'Économie circulaire & environnement': 'field',
  'Gouvernance, politiques publiques & transition': 'project',
  Transversale: 'network',
}

export const familyToIcon = (family: string): MetierIconKind =>
  FAMILY_TO_ICON[family] ?? 'project'
