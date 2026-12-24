import test from "node:test"
import assert from "node:assert/strict"
import { layoutWaterfall } from "../waterfall.ts"

test("contributions stack from the running total", () => {
  const bars = layoutWaterfall([
    { label: "a", value: 100 },
    { label: "b", value: 50 },
  ])
  assert.deepEqual(bars.map((b) => [b.start, b.end]), [[0, 100], [100, 150]])
})

test("a negative step runs downward from where the last one ended", () => {
  const bars = layoutWaterfall([
    { label: "a", value: 100 },
    { label: "b", value: -30 },
  ])
  assert.deepEqual(bars.map((b) => [b.start, b.end]), [[0, 100], [100, 70]])
})

test("a total bar is drawn from zero, not stacked", () => {
  const bars = layoutWaterfall([
    { label: "open", value: 100, total: true },
    { label: "add", value: 20 },
    { label: "close", value: 120, total: true },
  ])
  assert.deepEqual(bars[0], { step: bars[0].step, start: 0, end: 100, mismatch: undefined })
  assert.deepEqual([bars[2].start, bars[2].end], [0, 120])
})

test("a total that does not reconcile reports the difference", () => {
  // The failure that makes a waterfall worthless, and that no amount of
  // looking at it will reveal.
  const bars = layoutWaterfall([
    { label: "open", value: 100, total: true },
    { label: "add", value: 20 },
    { label: "close", value: 125, total: true },
  ])
  assert.equal(bars[2].mismatch, 5)
})

test("a reconciling total reports no mismatch at all", () => {
  const bars = layoutWaterfall([
    { label: "open", value: 1840, total: true },
    { label: "up", value: 412 },
    { label: "down", value: -214 },
    { label: "close", value: 2038, total: true },
  ])
  assert.equal(bars[3].mismatch, undefined)
})

test("floating point noise is not reported as a mismatch", () => {
  // 0.1 + 0.2 is 0.30000000000000004; a strict equality check would
  // flag a perfectly reconciled chart.
  const bars = layoutWaterfall([
    { label: "a", value: 0.1 },
    { label: "b", value: 0.2 },
    { label: "t", value: 0.3, total: true },
  ])
  assert.equal(bars[2].mismatch, undefined)
})

test("the stated total carries forward, not the computed one", () => {
  const bars = layoutWaterfall([
    { label: "open", value: 100, total: true },
    { label: "add", value: 20 },
    { label: "stated", value: 500, total: true },
    { label: "then", value: 10 },
  ])
  // Everything after the stated total builds on 500, not on 120.
  assert.deepEqual([bars[3].start, bars[3].end], [500, 510])
})

test("an empty set lays out to nothing rather than throwing", () => {
  assert.deepEqual(layoutWaterfall([]), [])
})

test("an opening total is a baseline, not a failed reconciliation", () => {
  // Nothing precedes it, so there is no arithmetic to disagree with.
  const bars = layoutWaterfall([{ label: "open", value: 100, total: true }])
  assert.equal(bars[0].mismatch, undefined)
})

test("a second total still reconciles the steps between them", () => {
  const bars = layoutWaterfall([
    { label: "open", value: 100, total: true },
    { label: "add", value: 20 },
    { label: "close", value: 999, total: true },
  ])
  assert.equal(bars[0].mismatch, undefined)
  assert.equal(bars[2].mismatch, 879)
})
