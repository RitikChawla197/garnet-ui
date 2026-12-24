import { test } from "node:test"
import assert from "node:assert/strict"
import { relativeTime, relativeTimeTtl } from "../relative-time.ts"

const now = new Date("2026-06-15T12:00:00")
const R = (iso: string, o: Record<string, unknown> = {}) =>
  relativeTime(new Date(iso), { now, locale: "en", ...o })

test("picks a sensible unit", () => {
  assert.equal(R("2026-06-15T12:00:00"), "now")
  assert.equal(R("2026-06-15T11:59:50"), "10 seconds ago")
  assert.equal(R("2026-06-15T11:40:00"), "20 minutes ago")
  assert.equal(R("2026-06-15T09:00:00"), "3 hours ago")
  assert.equal(R("2026-06-15T12:30:00"), "in 30 minutes")
  assert.equal(R("2026-05-29T12:00:00"), "2 weeks ago")
  assert.equal(R("2024-06-15T12:00:00"), "2 years ago")
})

test("the day unit follows the calendar date, not elapsed hours", () => {
  // Six yesterday evening is eighteen hours old and it is still yesterday.
  assert.equal(R("2026-06-14T18:00:00"), "yesterday")
  assert.equal(R("2026-06-16T09:00:00"), "tomorrow")
  assert.equal(R("2026-06-12T12:00:00"), "3 days ago")
  // Same date stays in hours however many there are.
  assert.equal(R("2026-06-15T02:00:00"), "10 hours ago")
})

test("something minutes old that crossed midnight still reads in hours", () => {
  assert.equal(
    relativeTime(new Date("2026-06-14T23:30:00"), { now: new Date("2026-06-15T00:30:00"), locale: "en" }),
    "1 hour ago",
  )
})

test("months are counted in calendar fields", () => {
  // 31 January to 1 March is 29 or 30 days depending on the year; both are
  // last month, and only comparing year and month gets that right.
  assert.equal(
    relativeTime(new Date("2026-01-31T12:00:00"), { now: new Date("2026-03-01T12:00:00"), locale: "en" }),
    "last month",
  )
})

test("style and numeric are passed through", () => {
  assert.equal(R("2026-06-12T12:00:00", { style: "narrow" }), "3d ago")
  assert.equal(R("2026-06-14T18:00:00", { numeric: false }), "1 day ago")
})

test("an invalid date yields nothing rather than NaN", () => {
  assert.equal(relativeTime(new Date("nope"), { now }), "")
})

test("ttl says when the text would change", () => {
  assert.equal(relativeTimeTtl(new Date("2026-06-15T11:59:50"), now), 1)
  assert.equal(relativeTimeTtl(new Date("2026-01-01T00:00:00"), now), 86400)
})
