/**
 * Scheduling maths for the Gantt chart.
 *
 * Pure so it can be tested in plain Node, and because the interesting
 * parts - ordering, the critical path, schedule conflicts - are worth
 * testing without a DOM.
 *
 * Dates are civil dates and `end` is inclusive, matching
 * `lib/calendar-month.ts`. A one-day task has start === end.
 */

import { addDays, daysBetween, type ISODate } from "./calendar-month.ts"

export interface GanttTask {
  id: string
  name: string
  start: ISODate
  /** Last day of work, inclusive. Omit for a one-day task. */
  end?: ISODate
  /** Ids of tasks that must finish before this one starts. */
  deps?: string[]
  /** 0-1. Omit when not tracked. */
  progress?: number
  tone?: string
}

export interface GanttBar {
  task: GanttTask
  /** Days from the chart's first day to this task's first day. */
  offset: number
  /** Length in days, always at least 1. */
  span: number
  critical: boolean
}

export interface GanttScale {
  start: ISODate
  end: ISODate
  /** Total days covered, inclusive of both ends. */
  days: number
}

const endOf = (t: GanttTask): ISODate =>
  t.end && daysBetween(t.start, t.end) >= 0 ? t.end : t.start

/** Duration in days, inclusive. A task from the 3rd to the 5th is 3. */
export function duration(t: GanttTask): number {
  return daysBetween(t.start, endOf(t)) + 1
}

/** The span the chart has to cover, padded by `padDays` on each side. */
export function ganttScale(tasks: GanttTask[], options: { padDays?: number } = {}): GanttScale | null {
  if (!tasks.length) return null
  const pad = options.padDays ?? 0
  let min = tasks[0].start
  let max = endOf(tasks[0])
  for (const t of tasks) {
    if (daysBetween(t.start, min) > 0) min = t.start
    if (daysBetween(max, endOf(t)) > 0) max = endOf(t)
  }
  const start = addDays(min, -pad)
  const end = addDays(max, pad)
  return { start, end, days: daysBetween(start, end) + 1 }
}

/**
 * Tasks in dependency order, and any that could not be ordered.
 *
 * A cycle is reported rather than thrown. Dependency graphs are edited
 * by hand and a cycle is an ordinary mistake, not an exceptional one -
 * a chart that renders the rest and marks the bad links is far more use
 * than one that throws and shows nothing. Libraries that recurse
 * without a visited set simply hang here.
 */
export function topoOrder(tasks: GanttTask[]): { order: GanttTask[]; cyclic: string[] } {
  const byId = new Map(tasks.map((t) => [t.id, t]))
  const indegree = new Map<string, number>()
  const dependents = new Map<string, string[]>()
  for (const t of tasks) indegree.set(t.id, 0)
  for (const t of tasks) {
    for (const d of t.deps ?? []) {
      // A dependency on a task that is not in the list is ignored rather
      // than counted, or nothing would ever become ready.
      if (!byId.has(d)) continue
      indegree.set(t.id, (indegree.get(t.id) ?? 0) + 1)
      dependents.set(d, [...(dependents.get(d) ?? []), t.id])
    }
  }
  const ready = tasks.filter((t) => (indegree.get(t.id) ?? 0) === 0).map((t) => t.id)
  const order: GanttTask[] = []
  /* Among tasks that are equally ready, the one that starts earliest
     goes first. Any topological order is correct, but a Gantt is read
     top to bottom as a timeline: a task with no dependencies that
     starts in week three has no business sitting on the second row.
     Id breaks the tie so the same input always draws the same chart. */
  const takeNext = () => {
    let best = 0
    for (let i = 1; i < ready.length; i++) {
      const a = byId.get(ready[i])!, b = byId.get(ready[best])!
      const d = daysBetween(b.start, a.start)
      if (d < 0 || (d === 0 && a.id < b.id)) best = i
    }
    return ready.splice(best, 1)[0]
  }
  while (ready.length) {
    const id = takeNext()
    order.push(byId.get(id)!)
    for (const next of dependents.get(id) ?? []) {
      const n = (indegree.get(next) ?? 0) - 1
      indegree.set(next, n)
      if (n === 0) ready.push(next)
    }
  }
  const placed = new Set(order.map((t) => t.id))
  return { order, cyclic: tasks.filter((t) => !placed.has(t.id)).map((t) => t.id) }
}

/**
 * The chain of dependent tasks whose total duration is longest - the
 * one that sets the finish date, and the one where a day lost is a day
 * lost on the whole project.
 *
 * Measured in working span rather than calendar dates, so it answers
 * "which chain is longest" and not "which tasks happen to run latest".
 * Those differ whenever the schedule has slack in it, and the second is
 * the one that misleads.
 */
export function criticalPath(tasks: GanttTask[]): string[] {
  const { order } = topoOrder(tasks)
  if (!order.length) return []
  const byId = new Map(tasks.map((t) => [t.id, t]))
  const best = new Map<string, number>()
  const from = new Map<string, string | null>()
  for (const t of order) {
    let longest = 0
    let prev: string | null = null
    for (const d of t.deps ?? []) {
      if (!byId.has(d) || !best.has(d)) continue
      const cand = best.get(d)!
      if (cand > longest) { longest = cand; prev = d }
    }
    best.set(t.id, longest + duration(t))
    from.set(t.id, prev)
  }
  let tail: string | null = null
  let max = -1
  // Ties resolve on id so the same graph always highlights the same
  // chain; an unstable highlight that moves between renders reads as
  // a bug even when both chains are genuinely equal.
  for (const [id, v] of best) {
    if (v > max || (v === max && tail !== null && id < tail)) { max = v; tail = id }
  }
  const chain: string[] = []
  for (let cur = tail; cur; cur = from.get(cur) ?? null) chain.push(cur)
  return chain.reverse()
}

/** Dependencies the dates break: a task starting on or before the day
 *  its predecessor finishes. Reported, never silently rescheduled -
 *  moving someone's dates without being asked is worse than drawing
 *  the conflict. */
export function scheduleConflicts(tasks: GanttTask[]): { task: string; dependsOn: string }[] {
  const byId = new Map(tasks.map((t) => [t.id, t]))
  const out: { task: string; dependsOn: string }[] = []
  for (const t of tasks) {
    for (const d of t.deps ?? []) {
      const p = byId.get(d)
      if (!p) continue
      if (daysBetween(endOf(p), t.start) <= 0) out.push({ task: t.id, dependsOn: d })
    }
  }
  return out
}

/** Bars positioned against the scale, in dependency order. */
export function ganttBars(tasks: GanttTask[], scale: GanttScale): GanttBar[] {
  const critical = new Set(criticalPath(tasks))
  const { order, cyclic } = topoOrder(tasks)
  const byId = new Map(tasks.map((t) => [t.id, t]))
  const all = [...order, ...cyclic.map((id) => byId.get(id)!)]
  return all.map((task) => ({
    task,
    offset: daysBetween(scale.start, task.start),
    span: Math.max(1, duration(task)),
    critical: critical.has(task.id),
  }))
}
