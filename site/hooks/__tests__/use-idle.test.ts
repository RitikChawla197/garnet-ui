import test from "node:test"
import assert from "node:assert/strict"
import { isIdle } from "../use-idle.ts"

test("idle once the timeout has elapsed, inclusive of the boundary", () => {
  assert.equal(isIdle(1000, 1000 + 5000, 5000), true)
  assert.equal(isIdle(1000, 1000 + 4999, 5000), false)
  assert.equal(isIdle(1000, 1000 + 5001, 5000), true)
})

test("a zero timeout means already idle, not never idle", () => {
  // A caller passing 0 means "count me as idle immediately". Treating
  // that as "never" is the obvious off-by-one and it silently disables
  // whatever the caller wired to it.
  assert.equal(isIdle(1000, 1000, 0), true)
  assert.equal(isIdle(1000, 1000, -1), true)
})

test("activity in the future does not report idle", () => {
  // Clocks move. A timestamp ahead of now must not wrap into idle.
  assert.equal(isIdle(2000, 1000, 500), false)
})

test("non-finite input reports active rather than idle", () => {
  // Defaulting to idle would log someone out on a NaN.
  assert.equal(isIdle(NaN, 1000, 500), false)
  assert.equal(isIdle(1000, NaN, 500), false)
  assert.equal(isIdle(1000, 2000, NaN), false)
})

test("a long absence stays idle rather than overflowing", () => {
  assert.equal(isIdle(0, 8 * 60 * 60 * 1000, 60_000), true)
})
