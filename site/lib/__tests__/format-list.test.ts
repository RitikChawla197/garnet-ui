import test from "node:test"
import assert from "node:assert/strict"
import { formatList, summariseList } from "../format-list.ts"

const en = { locale: "en-GB" } as const

test("the short cases are not special-cased wrongly", () => {
  assert.equal(formatList([], en), "")
  assert.equal(formatList(["one"], en), "one")
  assert.equal(formatList(["a", "b"], en), "a and b")
})

test("three or more join with the locale's conjunction", () => {
  assert.equal(formatList(["a", "b", "c"], en), "a, b and c")
})

test("disjunction is a different word, not a replaced one", () => {
  assert.equal(formatList(["a", "b", "c"], { ...en, type: "or" }), "a, b or c")
})

test("unit type joins without any conjunction", () => {
  const out = formatList(["a", "b", "c"], { ...en, type: "unit" })
  assert.doesNotMatch(out, /\band\b|\bor\b/)
  assert.match(out, /a.*b.*c/)
})

test("it is not an English join", () => {
  // Spanish uses "y", and the separator and conjunction both come from
  // the locale rather than from a template.
  assert.match(formatList(["a", "b", "c"], { locale: "es-ES" }), /\sy\s/)
  // German uses "und".
  assert.match(formatList(["a", "b", "c"], { locale: "de-DE" }), /\sund\s/)
})

test("empty and whitespace entries are dropped, not rendered", () => {
  assert.equal(formatList(["a", "", "  ", "b"], en), "a and b")
  assert.equal(formatList(["", "  "], en), "")
})

test("max summarises the tail through the same locale rules", () => {
  assert.equal(formatList(["a", "b", "c", "d"], { ...en, max: 2 }), "a, b and 2 others")
  // Singular overflow says "other", not "others".
  assert.equal(formatList(["a", "b", "c"], { ...en, max: 2 }), "a, b and 1 other")
})

test("max does nothing when the list already fits", () => {
  assert.equal(formatList(["a", "b"], { ...en, max: 5 }), "a and b")
  assert.equal(formatList(["a", "b", "c"], { ...en, max: 3 }), "a, b and c")
})

test("the overflow phrase can be supplied for another language", () => {
  const out = formatList(["a", "b", "c", "d"], {
    locale: "fr-FR",
    max: 2,
    overflow: (n) => `${n} autres`,
  })
  assert.match(out, /2 autres/)
  assert.match(out, /\set\s/)
})

test("summariseList is the same thing with max up front", () => {
  assert.equal(
    summariseList(["a.ts", "b.ts", "c.ts"], 2, en),
    formatList(["a.ts", "b.ts", "c.ts"], { ...en, max: 2 }),
  )
})
