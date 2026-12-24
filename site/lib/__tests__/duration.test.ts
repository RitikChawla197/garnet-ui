/**
 * Runs with no test framework at all:
 *
 *   node --test --experimental-strip-types lib/__tests__/
 *
 * node:test ships with Node, so these cost a consumer nothing to run -
 * which is the point. A library that tells you its utilities are tested
 * and then hands you no tests is asking to be taken on trust.
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { parseDuration, formatDuration } from "../duration.ts"

test("parses the shapes people type", () => {
  assert.equal(parseDuration("1h 30m"), 90)
  assert.equal(parseDuration("90"), 90, "a bare number is minutes")
  assert.equal(parseDuration("1:30"), 90, "colon is h:mm")
  assert.equal(parseDuration("1.5h"), 90)
  assert.equal(parseDuration("90 minutes"), 90)
  assert.equal(parseDuration("1d 2h 30m"), 1590)
})

test("unit alternatives are matched longest-first", () => {
  // A leading `d` would match the d of "days" and leave "ays" as junk.
  assert.equal(parseDuration("2 days"), 2880)
  assert.equal(parseDuration("1 day"), 1440)
  assert.equal(parseDuration("2d"), 2880)
})

test("fails loudly rather than partially", () => {
  assert.equal(parseDuration("1h banana 30m"), null, "partial understanding is rejected")
  assert.equal(parseDuration(""), null)
  assert.equal(parseDuration("0"), 0, "zero is a value, not a failure")
})

test("honours step and max", () => {
  assert.equal(parseDuration("97", { step: 15 }), 90)
  assert.equal(parseDuration("900", { max: 480 }), 480)
})

test("formats without trailing zero units", () => {
  assert.equal(formatDuration(60), "1h")
  assert.equal(formatDuration(90), "1h 30m")
  assert.equal(formatDuration(0), "0m")
  assert.equal(formatDuration(2880), "2d")
  assert.equal(formatDuration(60, { long: true }), "1 hour")
})
