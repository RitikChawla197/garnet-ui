import test from "node:test"
import assert from "node:assert/strict"
import { formatCompact, compactWithExact } from "../compact-number.ts"

const en = { locale: "en-US" } as const

test("below the threshold the number is written out in full", () => {
  assert.equal(formatCompact(0, en), "0")
  assert.equal(formatCompact(42, en), "42")
  assert.equal(formatCompact(999, en), "999")
})

test("the unit is chosen after rounding, not before", () => {
  // The bug in every hand-rolled version: 999,999 / 1000 is 999.999,
  // which prints as "1000.0K" once rounded. It is 1M.
  assert.equal(formatCompact(999_999, en), "1M")
  assert.equal(formatCompact(999_999_999, en), "1B")
})

test("ordinary values compact the way you would say them", () => {
  assert.equal(formatCompact(1000, en), "1K")
  assert.equal(formatCompact(1240, en), "1.24K")
  assert.equal(formatCompact(1_500_000, en), "1.5M")
})

test("negatives compact on their magnitude", () => {
  // -1500 must not fall through to the full form for being "less than"
  // the threshold.
  assert.equal(formatCompact(-1500, en), "-1.5K")
  assert.equal(formatCompact(-999, en), "-999")
})

test("significant digits are configurable", () => {
  assert.equal(formatCompact(1_234_567, { ...en, significant: 2 }), "1.2M")
  assert.equal(formatCompact(1_234_567, { ...en, significant: 4 }), "1.235M")
})

test("the long display spells the unit", () => {
  assert.match(formatCompact(1_500_000, { ...en, display: "long" }), /million/i)
})

test("a non-finite input returns the fallback rather than NaN", () => {
  for (const bad of [NaN, Infinity, -Infinity]) {
    assert.equal(formatCompact(bad, en), "\u2014")
  }
  assert.equal(formatCompact(NaN, { ...en, fallback: "n/a" }), "n/a")
})

test("the threshold is honoured", () => {
  assert.equal(formatCompact(5000, { ...en, threshold: 10_000 }), "5,000")
  assert.equal(formatCompact(50_000, { ...en, threshold: 10_000 }), "50K")
})

test("it is not an English suffix table", () => {
  // Japanese groups by ten-thousands: 12,000 is 1.2万. No K/M/B table
  // produces that, which is the whole reason to go through Intl.
  const ja = formatCompact(12_000, { locale: "ja-JP" })
  assert.match(ja, /\u4e07/)
})

test("compactWithExact produces both strings in one locale", () => {
  const { compact, exact } = compactWithExact(1_234_567, en)
  assert.equal(compact, "1.23M")
  assert.equal(exact, "1,234,567")
  const de = compactWithExact(1_234_567, { locale: "de-DE" })
  // German groups with dots; the pair must agree rather than mixing.
  assert.match(de.exact, /1\.234\.567/)
})

test("compactWithExact falls back on both halves together", () => {
  assert.deepEqual(compactWithExact(NaN, en), { compact: "\u2014", exact: "\u2014" })
})
