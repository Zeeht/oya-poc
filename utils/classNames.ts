/**
 * Helper de concaténation de classes CSS, équivalent du `c()` du bundle.
 * Filtre les valeurs falsy pour permettre `c('a', cond && 'b')`.
 *
 * @example
 *   classNames('btn', isPrimary && 'btn-primary', null) // → 'btn btn-primary'
 */
export const classNames = (...args: Array<string | false | null | undefined>): string =>
  args.filter(Boolean).join(' ')
