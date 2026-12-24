import { test } from "node:test"
import assert from "node:assert/strict"
import { truncate, truncateMiddle, graphemeLength } from "../truncate.ts"

test("counts what a reader counts", () => {
  assert.equal(graphemeLength("👍"), 1)
  assert.equal(graphemeLength("👨‍👩‍👧‍👦"), 1)
  assert.equal(graphemeLength("e\u0301"), 1, "a combining accent is one grapheme")
  // What the naive approach would have counted instead:
  assert.equal("👨‍👩‍👧‍👦".length, 11)
})

test("never splits a joined sequence", () => {
  // Cutting between the code points of a family turns it into several
  // people; cutting inside a surrogate pair yields a replacement box.
  assert.equal(truncate("ab👨‍👩‍👧‍👦cd", 4), "ab👨‍👩‍👧‍👦\u2026")
  assert.equal(truncate("ab👍cd", 4), "ab👍\u2026")
  assert.ok(!truncate("ab👍cd", 4).includes("\uFFFD"))
})

test("the result is never longer than asked for", () => {
  assert.equal(graphemeLength(truncate("hello world", 8)), 8)
  assert.equal(truncate("hello world", 8), "hello w\u2026")
  assert.equal(truncate("hello", 10), "hello", "short input is untouched")
})

test("word boundary backs up only when something survives", () => {
  assert.equal(truncate("hello world", 9, { wordBoundary: true }), "hello\u2026")
  // A single long word must still truncate rather than vanish.
  assert.equal(truncate("supercalifragilistic", 8, { wordBoundary: true }), "superca\u2026")
})

test("edges", () => {
  assert.equal(truncate("hello", 0), "")
  assert.equal(truncate("", 5), "")
  assert.equal(truncate("hello world", 7, { ellipsis: "..." }), "hell...")
})

test("middle truncation keeps both ends", () => {
  assert.equal(truncateMiddle("/usr/local/share/app/config.json", 20), "/usr/local\u2026nfig.json")
  assert.equal(graphemeLength(truncateMiddle("/usr/local/share/app/config.json", 20)), 20)
  assert.equal(truncateMiddle("short", 20), "short")
})
