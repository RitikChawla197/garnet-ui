/**
 * Which page numbers to show, and where the gaps go.
 *
 * The output is always the same length for a given config, which is the
 * whole point: a pager whose slot count changes as you move through it
 * shifts its own buttons under the cursor.
 */

export type PageSlot = number | "gap"

export interface PageSlotOptions {
  /** How many pages to show either side of the current one. */
  siblings?: number
  /** How many to always show at each end. */
  boundaries?: number
}

const range = (from: number, to: number): number[] =>
  from > to ? [] : Array.from({ length: to - from + 1 }, (_, i) => from + i)

/**
 * Always returns boundaries*2 + siblings*2 + 3 slots once the total exceeds
 * that, whatever page you are on. Near an edge the sibling window would
 * otherwise collapse - at page 1 the window runs backwards and produces
 * nothing - so those cases widen the visible run instead, keeping the row
 * the same length rather than letting the buttons shift under the cursor.
 */
export function pageSlots(
  current: number,
  total: number,
  { siblings = 1, boundaries = 1 }: PageSlotOptions = {},
): PageSlot[] {
  if (total <= 0) return []
  const width = boundaries * 2 + siblings * 2 + 3
  if (total <= width) return range(1, total)

  const page = Math.min(Math.max(1, current), total)
  const leftSibling = Math.max(page - siblings, boundaries + 1)
  const rightSibling = Math.min(page + siblings, total - boundaries)

  /* A gap is only worth drawing when it hides more than one page. Standing
     in for a single number is strictly worse than showing the number. */
  const leftGap = leftSibling > boundaries + 2
  const rightGap = rightSibling < total - boundaries - 1

  if (!leftGap && rightGap) {
    const run = boundaries + siblings * 2 + 2
    return [...range(1, run), "gap", ...range(total - boundaries + 1, total)]
  }
  if (leftGap && !rightGap) {
    const run = boundaries + siblings * 2 + 2
    return [...range(1, boundaries), "gap", ...range(total - run + 1, total)]
  }
  return [
    ...range(1, boundaries),
    "gap",
    ...range(leftSibling, rightSibling),
    "gap",
    ...range(total - boundaries + 1, total),
  ]
}
