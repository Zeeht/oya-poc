/**
 * Caractère d'espace insécable (U+00A0). Exposé comme constante pour éviter
 * les ambiguïtés au copier-coller et permettre aux tests d'être explicites.
 */
export const NBSP = ' '

/**
 * Formatte un nombre à la française : virgule décimale, espace insécable
 * comme séparateur de milliers. Utilisé par `<CountUp>` pour les stats
 * (« 3,5 M » plutôt que « 3.5 M »).
 *
 * @param n         - Nombre à formatter
 * @param decimals  - Nombre de décimales à afficher (défaut 0)
 * @param separator - Séparateur de milliers (défaut espace insécable U+00A0)
 *
 * @example
 *   formatFr(3500000)         // → "3<nbsp>500<nbsp>000"
 *   formatFr(3.5, 1)          // → "3,5"
 *   formatFr(1000, 0, '.')    // → "1.000"
 */
export const formatFr = (n: number, decimals = 0, separator: string = NBSP): string => {
  const fixed = decimals > 0 ? n.toFixed(decimals) : Math.round(n).toString()
  const [intPart, decPart] = fixed.split('.')
  const grouped = (intPart ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, separator)
  return decPart !== undefined ? `${grouped},${decPart}` : grouped
}
