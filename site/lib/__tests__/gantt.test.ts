import test from "node:test"
import assert from "node:assert/strict"
import {
  duration, ganttScale, topoOrder, criticalPath, scheduleConflicts, ganttBars,
  type GanttTask,
} from "../gantt.ts"

const t = (id: string, start: string, end?: string, deps?: string[]): GanttTask =>
  ({ id, name: id, start, ...(end ? { end } : {}), ...(deps ? { deps } : {}) })

test("duration counts both ends", () => {
  assert.equal(duration(t("a", "2026-03-03", "2026-03-05")), 3)
  assert.equal(duration(t("b", "2026-03-03")), 1, "a one-day task is one day, not zero")
  assert.equal(duration(t("c", "2026-03-05", "2026-03-03")), 1, "a backwards end falls back to one day")
})

test("ganttScale covers every task", () => {
  const s = ganttScale([t("a", "2026-03-10", "2026-03-12"), t("b", "2026-03-02"), t("c", "2026-03-20", "2026-03-25")])!
  assert.equal(s.start, "2026-03-02")
  assert.equal(s.end, "2026-03-25")
  assert.equal(s.days, 24)
})

test("ganttScale pads both sides and is null for no tasks", () => {
  const s = ganttScale([t("a", "2026-03-10", "2026-03-11")], { padDays: 2 })!
  assert.equal(s.start, "2026-03-08")
  assert.equal(s.end, "2026-03-13")
  assert.equal(s.days, 6)
  assert.equal(ganttScale([]), null)
})

test("topoOrder puts dependencies before dependents", () => {
  const tasks = [t("c", "2026-03-05", undefined, ["b"]), t("a", "2026-03-01"), t("b", "2026-03-03", undefined, ["a"])]
  const { order, cyclic } = topoOrder(tasks)
  assert.deepEqual(order.map((x) => x.id), ["a", "b", "c"])
  assert.deepEqual(cyclic, [])
})

test("topoOrder reports a cycle instead of hanging", () => {
  const tasks = [t("a", "2026-03-01", undefined, ["c"]), t("b", "2026-03-02", undefined, ["a"]), t("c", "2026-03-03", undefined, ["b"])]
  const { order, cyclic } = topoOrder(tasks)
  assert.deepEqual(order, [])
  assert.deepEqual(cyclic.sort(), ["a", "b", "c"])
})

test("topoOrder keeps the acyclic part of a partly cyclic graph", () => {
  const tasks = [t("ok", "2026-03-01"), t("x", "2026-03-02", undefined, ["y"]), t("y", "2026-03-03", undefined, ["x"])]
  const { order, cyclic } = topoOrder(tasks)
  assert.deepEqual(order.map((o) => o.id), ["ok"])
  assert.deepEqual(cyclic.sort(), ["x", "y"])
})

test("topoOrder ignores a dependency on a task that is not present", () => {
  const { order, cyclic } = topoOrder([t("a", "2026-03-01", undefined, ["ghost"])])
  assert.deepEqual(order.map((o) => o.id), ["a"], "a dangling dep must not block the task forever")
  assert.deepEqual(cyclic, [])
})

test("criticalPath follows the longest chain, not the latest dates", () => {
  // short chain finishes late; long chain is the one that sets the duration
  const tasks = [
    t("a", "2026-03-01", "2026-03-10"),              // 10 days
    t("b", "2026-03-11", "2026-03-20", ["a"]),       // 10 -> chain of 20
    t("solo", "2026-03-25", "2026-03-26"),           // 2 days, latest dates
  ]
  assert.deepEqual(criticalPath(tasks), ["a", "b"])
})

test("criticalPath picks the longer of two branches", () => {
  const tasks = [
    t("root", "2026-03-01", "2026-03-02"),                 // 2
    t("short", "2026-03-03", "2026-03-04", ["root"]),      // 2  -> 4
    t("long", "2026-03-03", "2026-03-09", ["root"]),       // 7  -> 9
    t("tail", "2026-03-10", "2026-03-11", ["short","long"])// 2  -> 11
  ]
  assert.deepEqual(criticalPath(tasks), ["root", "long", "tail"])
})

test("criticalPath is stable and safe on edge cases", () => {
  assert.deepEqual(criticalPath([]), [])
  assert.deepEqual(criticalPath([t("only", "2026-03-01", "2026-03-03")]), ["only"])
  const cyc = [t("a", "2026-03-01", undefined, ["b"]), t("b", "2026-03-02", undefined, ["a"])]
  assert.deepEqual(criticalPath(cyc), [], "a fully cyclic graph has no path to report")
})

test("scheduleConflicts flags a task starting before its predecessor ends", () => {
  const tasks = [t("a", "2026-03-01", "2026-03-10"), t("b", "2026-03-05", "2026-03-12", ["a"])]
  assert.deepEqual(scheduleConflicts(tasks), [{ task: "b", dependsOn: "a" }])
})

test("scheduleConflicts accepts a task starting the day after", () => {
  const tasks = [t("a", "2026-03-01", "2026-03-10"), t("b", "2026-03-11", "2026-03-12", ["a"])]
  assert.deepEqual(scheduleConflicts(tasks), [], "starting the next day is not a conflict")
})

test("scheduleConflicts flags a same-day start", () => {
  const tasks = [t("a", "2026-03-01", "2026-03-10"), t("b", "2026-03-10", undefined, ["a"])]
  assert.deepEqual(scheduleConflicts(tasks), [{ task: "b", dependsOn: "a" }])
})

test("ganttBars positions every task against the scale", () => {
  const tasks = [t("a", "2026-03-03", "2026-03-05"), t("b", "2026-03-06", "2026-03-06", ["a"])]
  const scale = ganttScale(tasks)!
  const bars = ganttBars(tasks, scale)
  assert.equal(bars.length, 2)
  assert.deepEqual(bars.map((b) => [b.task.id, b.offset, b.span]), [["a", 0, 3], ["b", 3, 1]])
  assert.ok(bars.every((b) => b.span >= 1))
})

test("ganttBars still returns tasks caught in a cycle", () => {
  const tasks = [t("ok", "2026-03-01"), t("x", "2026-03-02", undefined, ["y"]), t("y", "2026-03-03", undefined, ["x"])]
  const bars = ganttBars(tasks, ganttScale(tasks)!)
  assert.equal(bars.length, 3, "a cycle must not make tasks vanish from the chart")
  assert.deepEqual(bars.map((b) => b.task.id).sort(), ["ok", "x", "y"])
})

test("ganttBars marks the critical chain and nothing else", () => {
  const tasks = [
    t("a", "2026-03-01", "2026-03-10"),
    t("b", "2026-03-11", "2026-03-20", ["a"]),
    t("solo", "2026-03-25", "2026-03-26"),
  ]
  const bars = ganttBars(tasks, ganttScale(tasks)!)
  assert.deepEqual(bars.filter((b) => b.critical).map((b) => b.task.id).sort(), ["a", "b"])
})

test("topoOrder reads chronologically among equally ready tasks", () => {
  // Both "early" and "late" are free to start; a Gantt should not put
  // the one that starts in week three on the second row.
  const tasks = [
    t("late", "2026-03-20"),
    t("early", "2026-03-01", "2026-03-04"),
    t("after", "2026-03-05", "2026-03-08", ["early"]),
  ]
  assert.deepEqual(topoOrder(tasks).order.map((x) => x.id), ["early", "after", "late"])
})

test("topoOrder is deterministic for same-day ties", () => {
  const tasks = [t("b", "2026-03-01"), t("a", "2026-03-01"), t("c", "2026-03-01")]
  const once = topoOrder(tasks).order.map((x) => x.id)
  const twice = topoOrder([...tasks].reverse()).order.map((x) => x.id)
  assert.deepEqual(once, ["a", "b", "c"])
  assert.deepEqual(twice, once, "input order must not change the result")
})
