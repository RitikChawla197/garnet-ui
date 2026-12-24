import test from "node:test"
import assert from "node:assert/strict"
import { missedTicks } from "../use-interval.ts"

test("missedTicks counts whole ticks only", () => {
  assert.equal(missedTicks(1000, 1000), 1)
  assert.equal(missedTicks(2500, 1000), 2)
  assert.equal(missedTicks(999, 1000), 0)
})

test("missedTicks reports none for an elapsed time of nothing", () => {
  assert.equal(missedTicks(0, 1000), 0)
  assert.equal(missedTicks(-500, 1000), 0)
})

test("missedTicks refuses to divide by a delay with no cadence", () => {
  // A zero delay means "as fast as possible", which has no tick count.
  assert.equal(missedTicks(5000, 0), 0)
  assert.equal(missedTicks(5000, -10), 0)
})

test("missedTicks tolerates non-finite input", () => {
  assert.equal(missedTicks(NaN, 1000), 0)
  assert.equal(missedTicks(1000, NaN), 0)
  assert.equal(missedTicks(Infinity, 1000), 0)
})

test("missedTicks handles a long absence without overflowing", () => {
  // Eight hours away from a one-second clock.
  assert.equal(missedTicks(8 * 60 * 60 * 1000, 1000), 28_800)
})
