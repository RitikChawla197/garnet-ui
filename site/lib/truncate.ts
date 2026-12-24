/**
 * Truncating text without breaking it.
 *
 * String.length counts UTF-16 code units, so "👍".length is 2 and slicing
 * at 1 leaves a lone surrogate the browser draws as a replacement box.
 * Counting code points fixes that and is still wrong: "👨‍👩‍👧‍👦" is seven code
 * points joined by zero-width joiners, and cutting between them turns one
 * family into several people. The unit a reader perceives is the grapheme
 * cluster, which is what Intl.Segmenter produces.
 */

export interface TruncateOptions {
  /** Appended when something was removed. Default "…". */
  ellipsis?: string
  /** Back up to the last space rather than cutting mid-word. Default false. */
  wordBoundary?: boolean
  /** Count the ellipsis against the limit. Default true. */
  countEllipsis?: boolean
  locale?: string
}

type Segmenter = { segment: (s: string) => Iterable<{ segment: string }> }

function graphemes(input: string, locale?: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => Segmenter })
    .Segmenter
  if (Seg) {
    const seg = new Seg(locale, { granularity: "grapheme" })
    return Array.from(seg.segment(input), (s) => s.segment)
  }
  /* Array.from splits on code POINTS, which keeps surrogate pairs whole
     but still separates a joined sequence. It is the best available
     fallback where Segmenter is missing, not an equivalent. */
  return Array.from(input)
}

/** Length as a reader would count it: emoji and accents are one each. */
export function graphemeLength(input: string, locale?: string): number {
  return graphemes(input, locale).length
}

export function truncate(input: string, max: number, options: TruncateOptions = {}): string {
  const { ellipsis = "\u2026", wordBoundary = false, countEllipsis = true, locale } = options
  if (max <= 0) return ""
  if (typeof input !== "string" || input === "") return ""

  const g = graphemes(input, locale)
  if (g.length <= max) return input

  const cost = countEllipsis ? graphemeLength(ellipsis, locale) : 0
  /* At least one grapheme survives; an ellipsis on its own tells the
     reader nothing. */
  const keep = Math.max(1, max - cost)
  let out = g.slice(0, keep).join("")

  if (wordBoundary) {
    const cut = out.replace(/\s+\S*$/, "")
    /* Only back up if something is left. A single long word would
       otherwise truncate to nothing at all. */
    if (cut.trim().length > 0) out = cut
  }

  return out.replace(/\s+$/, "") + ellipsis
}

/** Middle truncation, for paths and hashes where both ends carry meaning. */
export function truncateMiddle(input: string, max: number, options: TruncateOptions = {}): string {
  const { ellipsis = "\u2026", locale } = options
  if (max <= 0) return ""
  const g = graphemes(input, locale)
  if (g.length <= max) return input

  const cost = graphemeLength(ellipsis, locale)
  const keep = Math.max(2, max - cost)
  const head = Math.ceil(keep / 2)
  const tail = keep - head
  return g.slice(0, head).join("") + ellipsis + (tail > 0 ? g.slice(g.length - tail).join("") : "")
}
