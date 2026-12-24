/**
 * Sorting strings the way a person reads them.
 *
 * ["file2", "file10"].sort() puts file10 first, because it compares code
 * unit by code unit and "1" is less than "2". Intl.Collator with
 * numeric:true compares the digit RUNS as numbers, which is what anyone
 * looking at a file list expects - and it gets accents and case right in
 * the reader's locale rather than by code point.
 */

export interface NaturalSortOptions {
  locale?: string | string[]
  /**
   * "base" ignores case and accents; "variant" distinguishes both.
   *
   * At "base", "a" and "A" compare EQUAL. Array.sort is stable, so tied
   * items keep the order they arrived in rather than taking a defined
   * one - use "variant" if the case ordering has to be deterministic.
   */
  sensitivity?: "base" | "accent" | "case" | "variant"
  descending?: boolean
}

const cache = new Map<string, Intl.Collator>()
function collator(o: NaturalSortOptions) {
  const key = `${Array.isArray(o.locale) ? o.locale.join(",") : o.locale ?? ""}|${o.sensitivity ?? "base"}`
  let c = cache.get(key)
  if (!c) {
    c = new Intl.Collator(o.locale, { numeric: true, sensitivity: o.sensitivity ?? "base" })
    cache.set(key, c)
  }
  return c
}

/** A comparator, for passing to sort. */
export function naturalCompare(options: NaturalSortOptions = {}) {
  const c = collator(options)
  const dir = options.descending ? -1 : 1
  return (a: string, b: string) => c.compare(a, b) * dir
}

/**
 * Returns a NEW sorted array.
 *
 * Array.prototype.sort mutates in place, so sorting a prop reorders the
 * caller's own data behind its back - which surfaces later as a stale
 * render somewhere unrelated.
 */
export function naturalSort(items: string[], options?: NaturalSortOptions): string[]
export function naturalSort<T>(items: T[], key: (item: T) => string, options?: NaturalSortOptions): T[]
export function naturalSort<T>(
  items: T[],
  keyOrOptions?: ((item: T) => string) | NaturalSortOptions,
  maybeOptions?: NaturalSortOptions,
): T[] {
  const key = typeof keyOrOptions === "function" ? keyOrOptions : undefined
  const options = (typeof keyOrOptions === "function" ? maybeOptions : keyOrOptions) ?? {}
  const cmp = naturalCompare(options)
  return [...items].sort((a, b) =>
    cmp(key ? key(a) : String(a), key ? key(b) : String(b)),
  )
}
