import test from "node:test"
import assert from "node:assert/strict"
import { minutesUntil, backoffDelay, countdownParts } from "../maintenance.ts"

const T = 1_700_000_000_000

test("minutes remaining round up, so 90 seconds reads as 2", () => {
  // Rounding down would show "1 minute" for 119 seconds and then sit
  // there for a minute looking stuck.
  assert.equal(minutesUntil(T + 90_000, T), 2)
  assert.equal(minutesUntil(T + 60_000, T), 1)
  assert.equal(minutesUntil(T + 1_000, T), 1)
})

test("a passed deadline clamps to zero, never negative", () => {
  // "-3 minutes" tells the reader the page is broken too.
  assert.equal(minutesUntil(T - 1, T), 0)
  assert.equal(minutesUntil(T - 60 * 60_000, T), 0)
  assert.equal(minutesUntil(T, T), 0)
})

test("no deadline means no countdown", () => {
  assert.equal(minutesUntil(null, T), null)
})

test("a Date and a timestamp are equivalent", () => {
  assert.equal(minutesUntil(new Date(T + 300_000), T), minutesUntil(T + 300_000, T))
})

test("non-finite input yields null rather than NaN on screen", () => {
  assert.equal(minutesUntil(NaN, T), null)
  assert.equal(minutesUntil(T, NaN), null)
  assert.equal(minutesUntil(new Date("nonsense"), T), null)
})

test("backoff doubles from the base", () => {
  assert.equal(backoffDelay(0, 1000, 60_000), 1000)
  assert.equal(backoffDelay(1, 1000, 60_000), 2000)
  assert.equal(backoffDelay(2, 1000, 60_000), 4000)
  assert.equal(backoffDelay(5, 1000, 60_000), 32_000)
})

test("backoff is capped, and stays capped at absurd attempt counts", () => {
  // 2 ** 2000 is Infinity; the cap has to be applied after the doubling,
  // not folded into it, or this returns NaN.
  assert.equal(backoffDelay(6, 1000, 60_000), 60_000)
  assert.equal(backoffDelay(100, 1000, 60_000), 60_000)
  assert.equal(backoffDelay(2000, 1000, 60_000), 60_000)
})

test("a negative or non-finite attempt falls back to the base delay", () => {
  assert.equal(backoffDelay(-1, 1000, 60_000), 1000)
  assert.equal(backoffDelay(NaN, 1000, 60_000), 1000)
})

test("the countdown unit is the one a person would say", () => {
  // Always-minutes is correct arithmetic and useless copy.
  assert.deepEqual(countdownParts(T + 18 * 60_000, T), { value: 18, unit: "minute" })
  assert.deepEqual(countdownParts(T + 59 * 60_000, T), { value: 59, unit: "minute" })
  assert.deepEqual(countdownParts(T + 3 * 60 * 60_000, T), { value: 3, unit: "hour" })
  assert.deepEqual(countdownParts(T + 36 * 60 * 60_000, T), { value: 2, unit: "day" })
})

test("the unit boundary does not skip or repeat", () => {
  // 60 minutes is an hour, 59 is still minutes.
  assert.equal(countdownParts(T + 60 * 60_000, T)!.unit, "hour")
  assert.equal(countdownParts(T + 59 * 60_000 - 1, T)!.unit, "minute")
})

test("countdownParts clamps like minutesUntil does", () => {
  assert.deepEqual(countdownParts(T - 5_000, T), { value: 0, unit: "minute" })
  assert.equal(countdownParts(null, T), null)
  assert.equal(countdownParts(NaN, T), null)
})
