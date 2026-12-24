export interface CompactNumberOptions {
  locale?: string
  /**
   * Below this, the number is written out in full. 1,240 reads better
   * than 1.2K in a table of exact figures. Default 1000.
   */
  threshold?: number
  /** Significant digits in the compact form. Default 3 ("1.24M"). */
  significant?: number
  /** "short" gives 1.2K, "long" gives 1.2 thousand. Default "short". */
  display?: "short" | "long"
  /** Shown instead of a number when the input is not finite. Default "—". */
  fallback?: string
}

/**
 * Formats a number compactly, in the reader's language.
 *
 * The hand-rolled version of this - divide by 1000, pick a suffix from an
 * array - is wrong twice. It rounds 999,999 to "1000.0K" instead of "1M",
 * because it chooses the unit before rounding rather than after. And its
 * suffix table is English: Japanese groups by ten-thousands, so 12,000 is
 * 1.2万, and no amount of K/M/B produces that. Intl knows both.
 */
export function formatCompact(
  value: number,
  options: CompactNumberOptions = {},
): string {
  const {
    locale,
    threshold = 1000,
    significant = 3,
    display = "short",
    fallback = "\u2014",
  } = options

  if (typeof value !== "number" || !Number.isFinite(value)) return fallback

  /* Compared on the magnitude, so -1,500 compacts exactly as 1,500 does
     rather than falling through to the full form for being "below" it. */
  if (Math.abs(value) < threshold) {
    return new Intl.NumberFormat(locale).format(value)
  }

  return new Intl.NumberFormat(locale, {
    notation: "compact",
    compactDisplay: display,
    maximumSignificantDigits: significant,
  }).format(value)
}

/**
 * The compact form plus the exact one, for a title attribute.
 *
 * A compacted number has lost information, and the usual fix - a tooltip
 * with the real figure - needs both strings produced the same way, in the
 * same locale, or they disagree about the separator.
 */
export function compactWithExact(
  value: number,
  options: CompactNumberOptions = {},
): { compact: string; exact: string } {
  const { locale, fallback = "\u2014" } = options
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return { compact: fallback, exact: fallback }
  }
  return {
    compact: formatCompact(value, options),
    exact: new Intl.NumberFormat(locale).format(value),
  }
}
