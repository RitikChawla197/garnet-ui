/* Set before the module loads and before any Date is constructed, so the
   DST cases below run in a zone that actually has one. Node reads TZ
   lazily, so this takes effect for everything that follows. */
process.env.TZ = "America/New_York"

import test from "node:test"
import assert from "node:assert/strict"
import {
  toISODate, fromISODate, addDays, daysBetween,
  monthGrid, clipToWeek, packWeekLanes, monthLayout,
  type CalendarEvent,
} from "../calendar-month.ts"

const ev = (id: string, start: string, end?: string): CalendarEvent =>
  ({ id, title: id, start, ...(end ? { end } : {}) })

test("the zone under test really has daylight saving", () => {
  // If this fails the DST assertions below are vacuous rather than wrong,
  // which is the failure mode worth catching loudest.
  const jan = new Date(2026, 0, 15).getTimezoneOffset()
  const jul = new Date(2026, 6, 15).getTimezoneOffset()
  assert.notEqual(jan, jul, "TZ did not take effect - DST cases prove nothing")
})

test("toISODate reads local time, not UTC", () => {
  // 11pm on the 8th in New York is already the 9th in UTC. toISOString()
  // would hand back the wrong day; this must not.
  const d = new Date(2026, 2, 8, 23, 30)
  assert.equal(toISODate(d), "2026-03-08")
})

test("fromISODate rejects dates that do not exist", () => {
  assert.equal(fromISODate("2026-02-30"), null, "Feb 30 must not roll into March")
  assert.equal(fromISODate("2026-13-01"), null)
  assert.equal(fromISODate("not-a-date"), null)
  assert.equal(toISODate(fromISODate("2026-02-28")!), "2026-02-28")
  assert.equal(toISODate(fromISODate("2028-02-29")!), "2028-02-29", "leap day is real")
})

test("addDays crosses the spring-forward boundary exactly once", () => {
  // 2026-03-08 is when US clocks jump forward. Millisecond arithmetic
  // lands on the 8th again at 23:00; setDate does not.
  assert.equal(addDays("2026-03-07", 1), "2026-03-08")
  assert.equal(addDays("2026-03-08", 1), "2026-03-09")
})

test("addDays crosses the autumn boundary, month ends and year ends", () => {
  assert.equal(addDays("2026-11-01", 1), "2026-11-02") // fall back
  assert.equal(addDays("2026-01-31", 1), "2026-02-01")
  assert.equal(addDays("2026-12-31", 1), "2027-01-01")
  assert.equal(addDays("2026-03-01", -1), "2026-02-28")
})

test("addDays advances by exactly one day on every day of a year", () => {
  let d = "2026-01-01"
  for (let i = 0; i < 365; i++) {
    const next = addDays(d, 1)
    assert.equal(daysBetween(d, next), 1, `${d} -> ${next} was not one day`)
    d = next
  }
  assert.equal(d, "2027-01-01")
})

test("daysBetween is unaffected by a DST transition in the span", () => {
  assert.equal(daysBetween("2026-03-07", "2026-03-09"), 2)
  assert.equal(daysBetween("2026-10-31", "2026-11-02"), 2)
  assert.equal(daysBetween("2026-03-09", "2026-03-07"), -2)
  assert.equal(daysBetween("2026-05-01", "2026-05-01"), 0)
})

test("monthGrid is always six weeks so the page never jumps", () => {
  for (const m of [0, 1, 4, 8, 11]) {
    const g = monthGrid(2026, m)
    assert.equal(g.length, 6, `month ${m} was not six rows`)
    assert.ok(g.every((w) => w.length === 7))
  }
})

test("monthGrid borrows the right leading days", () => {
  // 1 March 2026 is a Sunday, so a Sunday-start grid needs no lead.
  const sun = monthGrid(2026, 2, { weekStartsOn: 0 })
  assert.equal(sun[0][0].date, "2026-03-01")
  assert.equal(sun[0][0].inMonth, true)

  // Monday-start borrows the six days before it from February.
  const mon = monthGrid(2026, 2, { weekStartsOn: 1 })
  assert.equal(mon[0][0].date, "2026-02-23")
  assert.equal(mon[0][0].inMonth, false)
  assert.equal(mon[0][6].date, "2026-03-01")
  assert.equal(mon[0][6].inMonth, true)
})

test("monthGrid days run consecutively with no gap or repeat", () => {
  const flat = monthGrid(2026, 1, { weekStartsOn: 1 }).flat()
  assert.equal(flat.length, 42)
  for (let i = 1; i < flat.length; i++) {
    assert.equal(daysBetween(flat[i - 1].date, flat[i].date), 1)
  }
  assert.equal(new Set(flat.map((d) => d.date)).size, 42, "a date repeated")
})

test("clipToWeek treats end as inclusive", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0] // 1-7 March
  const seg = clipToWeek(ev("a", "2026-03-03", "2026-03-05"), week)!
  assert.equal(seg.from, 2)
  assert.equal(seg.to, 4, "3rd to 5th covers three days, not two")
  assert.equal(seg.continuesBefore, false)
  assert.equal(seg.continuesAfter, false)
})

test("clipToWeek marks events that run past either edge", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[1] // 8-14 March
  const through = clipToWeek(ev("a", "2026-03-05", "2026-03-20"), week)!
  assert.equal(through.from, 0)
  assert.equal(through.to, 6)
  assert.equal(through.continuesBefore, true)
  assert.equal(through.continuesAfter, true)
})

test("clipToWeek returns null for weeks the event misses", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0] // 1-7 March
  assert.equal(clipToWeek(ev("a", "2026-03-20"), week), null)
  assert.equal(clipToWeek(ev("b", "2026-02-10", "2026-02-20"), week), null)
})

test("clipToWeek survives a backwards or malformed end", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0]
  const back = clipToWeek(ev("a", "2026-03-04", "2026-03-01"), week)!
  assert.equal(back.from, 3)
  assert.equal(back.to, 3, "an end before the start falls back to one day")
})

test("packWeekLanes never overlaps two events in one cell", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0]
  const { segments } = packWeekLanes(
    [ev("a", "2026-03-01", "2026-03-04"), ev("b", "2026-03-03", "2026-03-06"),
     ev("c", "2026-03-04"), ev("d", "2026-03-01", "2026-03-07")],
    week,
  )
  const seen = new Set<string>()
  for (const s of segments) {
    for (let c = s.from; c <= s.to; c++) {
      const key = `${s.lane}:${c}`
      assert.ok(!seen.has(key), `lane ${s.lane} column ${c} used twice`)
      seen.add(key)
    }
  }
})

test("packWeekLanes keeps a multi-day bar on one lane for its whole run", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0]
  const { segments } = packWeekLanes(
    [ev("long", "2026-03-01", "2026-03-07"), ev("s1", "2026-03-02"), ev("s2", "2026-03-05")],
    week,
  )
  const long = segments.find((s) => s.event.id === "long")!
  assert.equal(long.lane, 0, "the week-long bar should settle at the top")
  assert.equal(long.from, 0)
  assert.equal(long.to, 6)
  assert.ok(segments.filter((s) => s.event.id !== "long").every((s) => s.lane > 0))
})

test("packWeekLanes is stable for events that are otherwise identical", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0]
  const run = (order: CalendarEvent[]) =>
    packWeekLanes(order, week).segments
      .map((s) => `${s.event.id}@${s.lane}`).sort().join(",")
  const a = [ev("x", "2026-03-02"), ev("y", "2026-03-02"), ev("z", "2026-03-02")]
  assert.equal(run(a), run([...a].reverse()), "lane assignment changed with input order")
})

test("maxLanes spends one lane on the overflow control itself", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0]
  const events = [1, 2, 3, 4, 5].map((n) => ev(`e${n}`, "2026-03-03"))
  const { segments, hidden, laneCount } = packWeekLanes(events, week, { maxLanes: 3 })
  assert.equal(laneCount, 5, "all five still need a lane before the cap")
  assert.equal(segments.length, 2, "cap of 3 shows 2 bars and keeps a row for +N")
  assert.equal(hidden[2], 3, "the other three are counted as hidden on that day")
  assert.ok(hidden.every((h, i) => i === 2 || h === 0))
})

test("maxLanes counts a hidden multi-day event on every day it covers", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0]
  const events = [
    ev("a", "2026-03-01", "2026-03-07"), ev("b", "2026-03-01", "2026-03-07"),
    ev("c", "2026-03-01", "2026-03-07"),
  ]
  const { hidden } = packWeekLanes(events, week, { maxLanes: 2 })
  assert.deepEqual(hidden, [2, 2, 2, 2, 2, 2, 2])
})

test("no cap means nothing is hidden", () => {
  const week = monthGrid(2026, 2, { weekStartsOn: 0 })[0]
  const events = [1, 2, 3, 4, 5, 6].map((n) => ev(`e${n}`, "2026-03-03"))
  const { segments, hidden } = packWeekLanes(events, week)
  assert.equal(segments.length, 6)
  assert.ok(hidden.every((h) => h === 0))
})

test("monthLayout places an event in every week it touches", () => {
  const weeks = monthLayout(2026, 2, [ev("span", "2026-03-04", "2026-03-18")], { weekStartsOn: 0 })
  const touched = weeks
    .map((w, i) => (w.segments.some((s) => s.event.id === "span") ? i : -1))
    .filter((i) => i >= 0)
  assert.deepEqual(touched, [0, 1, 2], "a 15-day event spans three of the six rows")
})

test("monthLayout tolerates an empty event list", () => {
  const weeks = monthLayout(2026, 2, [])
  assert.equal(weeks.length, 6)
  assert.ok(weeks.every((w) => w.segments.length === 0 && w.laneCount === 0))
})
