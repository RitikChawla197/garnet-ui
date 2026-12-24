export interface WaterfallStep {
  label: string
  /** Signed. Negative values are drops. */
  value: number
  /**
   * Marks a running total rather than a contribution. A total bar is
   * drawn from zero and must equal the sum of everything before it.
   */
  total?: boolean
}

export interface WaterfallBar {
  step: WaterfallStep
  start: number
  end: number
  /** Set only when a total does not equal what came before it. */
  mismatch?: number
}

/* Floating point: 0.1 + 0.2 is 0.30000000000000004, so a strict equality
   check would flag a perfectly reconciled chart as broken. */
const EPSILON = 1e-9

/**
 * Walks a waterfall's steps and returns where each bar starts and ends
 * on the value axis.
 *
 * The part worth having is the reconciliation. A waterfall whose bars do
 * not add up to its stated total is lying with a straight face, and it
 * is the one failure you cannot see by looking at the chart - every bar
 * is drawn at a plausible height either way. Here the discrepancy is
 * returned so the caller can show it rather than paint over it.
 *
 * A stated total also carries forward to the steps after it: a chart
 * should show the figure it was given and flag the disagreement, not
 * quietly substitute its own arithmetic.
 */
export function layoutWaterfall(steps: readonly WaterfallStep[]): WaterfallBar[] {
  let running = 0
  /* A total only reconciles something if contributions came before it.
     An opening balance is a baseline, not a claim about prior steps, and
     reporting it as "100 away from the steps before it" would be a
     warning about arithmetic nobody performed. */
  let contributionsSinceTotal = false
  const bars: WaterfallBar[] = []
  for (const step of steps) {
    if (step.total) {
      const mismatch = step.value - running
      bars.push({
        step,
        start: 0,
        end: step.value,
        mismatch:
          contributionsSinceTotal && Math.abs(mismatch) > EPSILON ? mismatch : undefined,
      })
      running = step.value
      contributionsSinceTotal = false
    } else {
      contributionsSinceTotal = true
      const start = running
      running += step.value
      bars.push({ step, start, end: running })
    }
  }
  return bars
}
