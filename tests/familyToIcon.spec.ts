/**
 * Tests du mapping family (bloc Airtable) → iconKind d'affichage.
 */
import { describe, it, expect } from 'vitest'
import { familyToIcon } from '../utils/familyToIcon'

describe('familyToIcon', () => {
  it.each([
    ['Production agricole', 'field'],
    ['Transformation agroalimentaire & industries', 'kitchen'],
    ['Logistique, distribution & circuits courts', 'logistic'],
    ['Restauration & métiers de bouche', 'kitchen'],
    ['Nutrition, santé & consommation', 'network'],
    ['Économie circulaire & environnement', 'field'],
    ['Gouvernance, politiques publiques & transition', 'project'],
    ['Transversale', 'network'],
  ])('%s → %s', (family, icon) => {
    expect(familyToIcon(family)).toBe(icon)
  })

  it('bloc inconnu → project (défaut)', () => {
    expect(familyToIcon('Bloc fantaisiste')).toBe('project')
    expect(familyToIcon('')).toBe('project')
  })
})
