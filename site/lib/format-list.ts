export interface ListOptions {
  locale?: string | string[]
  /**
   * "and" (conjunction), "or" (disjunction), or none at all (unit).
   * Default "and".
   */
  type?: "and" | "or" | "unit"
  /** "long" gives "a, b and c"; "narrow" gives "a, b, c". Default "long". */
  style?: "long" | "short" | "narrow"
  /** Show at most this many, then summarise the rest. */
  max?: number
  /**
   * Builds the overflow entry. Default is English ("3 others").
   *
   * Supplied rather than inferred for the same reason ordinal suffixes
   * are: Intl can order and join a list in any language, but it has no
   * phrase for "and N others", and guessing one in English inside a
   * French sentence is worse than asking.
   */
  overflow?: (count: number) => string
}

const LIST_TYPE = { and: "conjunction", or: "disjunction", unit: "unit" } as const

/**
 * Joins a list the way the reader's language does.
 *
 * `items.join(", ")` plus a hand-placed " and " is the usual version and
 * it is English-only: Spanish switches "y" to "e" before an i- sound,
 * Japanese uses a different separator entirely, and the Oxford comma is
 * a per-locale convention rather than a style choice. Intl.ListFormat
 * knows all of it.
 */
export function formatList(items: readonly string[], options: ListOptions = {}): string {
  const {
    locale,
    type = "and",
    style = "long",
    max,
    overflow = (n) => `${n} other${n === 1 ? "" : "s"}`,
  } = options

  const clean = items.filter((s) => typeof s === "string" && s.trim() !== "")
  if (clean.length === 0) return ""
  if (clean.length === 1) return clean[0]

  let parts = clean
  if (typeof max === "number" && max > 0 && clean.length > max) {
    /* The overflow entry is itself a list item, so the locale's own
       separator and conjunction apply to it too - rather than bolting
       "and 3 others" onto the end with an English comma. */
    parts = [...clean.slice(0, max), overflow(clean.length - max)]
  }

  try {
    return new Intl.ListFormat(locale, {
      type: LIST_TYPE[type] ?? "conjunction",
      style,
    }).format(parts)
  } catch {
    /* Intl.ListFormat is widely available but not universal, and a list
       that renders without its conjunction is better than a thrown
       error in the middle of a sentence. */
    return parts.join(", ")
  }
}

/**
 * "3 files" style counting with the items named:
 *   summariseList(["a.ts","b.ts","c.ts"], 2)  ->  "a.ts, b.ts and 1 other"
 */
export function summariseList(
  items: readonly string[],
  max: number,
  options: Omit<ListOptions, "max"> = {},
): string {
  return formatList(items, { ...options, max })
}
