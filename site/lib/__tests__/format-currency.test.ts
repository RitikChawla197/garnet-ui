import test from "node:test"
import assert from "node:assert/strict"
import {
  minorUnitExponent,
  fromMinorUnits,
  toMinorUnits,
  formatCurrency,
  formatMinorUnits,
} from "../format-currency.ts"

test("minor unit exponents are not all two", () => {
  assert.equal(minorUnitExponent("USD"), 2)
  assert.equal(minorUnitExponent("EUR"), 2)
  // No minor unit at all.
  assert.equal(minorUnitExponent("JPY"), 0)
  assert.equal(minorUnitExponent("KRW"), 0)
  // Three.
  assert.equal(minorUnitExponent("BHD"), 3)
  assert.equal(minorUnitExponent("KWD"), 3)
})

test("an unknown currency code does not throw mid-conversion", () => {
  assert.equal(minorUnitExponent("ZZZ"), 2)
  assert.equal(minorUnitExponent(""), 2)
})

test("fromMinorUnits divides by the right power of ten", () => {
  // The bug: dividing everything by 100.
  assert.equal(fromMinorUnits(1999, "USD"), 19.99)
  assert.equal(fromMinorUnits(1000, "JPY"), 1000) // not 10
  assert.equal(fromMinorUnits(1000, "BHD"), 1) // not 10
})

test("toMinorUnits rounds rather than truncating", () => {
  // 19.99 * 100 is 1998.9999999999998 in binary floating point.
  // Truncating bills a cent short.
  assert.equal(toMinorUnits(19.99, "USD"), 1999)
  assert.equal(toMinorUnits(0.1 + 0.2, "USD"), 30)
  assert.equal(toMinorUnits(1000, "JPY"), 1000)
  assert.equal(toMinorUnits(1, "BHD"), 1000)
})

test("the round trip survives the currencies that are not two-decimal", () => {
  for (const [amount, code] of [
    [1999, "USD"],
    [1000, "JPY"],
    [1000, "BHD"],
    [12345, "KWD"],
  ] as const) {
    assert.equal(toMinorUnits(fromMinorUnits(amount, code), code), amount)
  }
})

test("locale and currency are independent", () => {
  // A German reader looking at a dollar price gets German grouping.
  const us = formatCurrency(1234.56, "USD", { locale: "en-US" })
  const de = formatCurrency(1234.56, "USD", { locale: "de-DE" })
  assert.match(us, /1,234\.56/)
  assert.match(de, /1\.234,56/)
  assert.notEqual(us, de)
})

test("a yen amount is formatted without a fraction", () => {
  const out = formatCurrency(1000, "JPY", { locale: "ja-JP" })
  assert.doesNotMatch(out, /\.\d/)
})

test("whole drops the fraction for summary figures", () => {
  assert.doesNotMatch(formatCurrency(1234.56, "USD", { locale: "en-US", whole: true }), /\./)
})

test("display styles are carried through", () => {
  assert.match(formatCurrency(5, "USD", { locale: "en-US", display: "code" }), /USD/)
  assert.match(formatCurrency(5, "USD", { locale: "en-US", display: "name" }), /dollar/i)
})

test("non-finite amounts return the fallback, never NaN on screen", () => {
  for (const bad of [NaN, Infinity, -Infinity]) {
    assert.equal(formatCurrency(bad, "USD"), "\u2014")
  }
  assert.equal(formatCurrency(NaN, "USD", { fallback: "n/a" }), "n/a")
})

test("an invalid currency code returns the fallback rather than throwing", () => {
  assert.equal(formatCurrency(5, "not-a-code", { locale: "en-US" }), "\u2014")
})

test("formatMinorUnits goes from a payment API amount to a price in one step", () => {
  assert.match(formatMinorUnits(1999, "USD", { locale: "en-US" }), /19\.99/)
  // The case that breaks a divide-by-100 app: this is ¥1000, not ¥10.
  assert.match(formatMinorUnits(1000, "JPY", { locale: "ja-JP" }), /1,000/)
})
