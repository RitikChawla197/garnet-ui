import { test } from "node:test"
import assert from "node:assert/strict"
import { naturalSort, naturalCompare } from "../natural-sort.ts"

test("digit runs compare as numbers", () => {
  // The default sort puts file10 before file2, because "1" < "2".
  assert.deepEqual(["file2", "file10", "file1"].sort(), ["file1", "file10", "file2"])
  assert.deepEqual(naturalSort(["file2", "file10", "file1"]), ["file1", "file2", "file10"])
})

test("handles numbers anywhere in the string", () => {
  assert.deepEqual(naturalSort(["v1.9.0", "v1.10.0", "v1.2.0"]), ["v1.2.0", "v1.9.0", "v1.10.0"])
  assert.deepEqual(naturalSort(["Chapter 10", "Chapter 2", "Chapter 1"]),
    ["Chapter 1", "Chapter 2", "Chapter 10"])
})

test("does not mutate the input", () => {
  // Array.prototype.sort reorders in place, which silently reorders a prop.
  const input = ["b", "a"]
  const out = naturalSort(input)
  assert.deepEqual(input, ["b", "a"])
  assert.deepEqual(out, ["a", "b"])
  assert.notEqual(input, out)
})

test("sorts objects by a key", () => {
  const rows = [{ n: "item12" }, { n: "item3" }]
  assert.deepEqual(naturalSort(rows, (r) => r.n).map((r) => r.n), ["item3", "item12"])
})

test("accents sort in locale order, not by code point", () => {
  // By code point every accented letter lands after z.
  assert.deepEqual(naturalSort(["éclair", "eagle", "zebra"], { locale: "fr" }),
    ["eagle", "éclair", "zebra"])
  assert.deepEqual(naturalSort(["Zürich", "Zagreb", "Zulu"], { locale: "de" }),
    ["Zagreb", "Zulu", "Zürich"])
})

test("base sensitivity ties case, so input order is preserved", () => {
  // Not an accident: "a" and "A" compare EQUAL at base sensitivity, and
  // Array.sort is stable, so ties come out in the order they went in.
  assert.equal(naturalCompare()("a", "A"), 0)
  assert.deepEqual(naturalSort(["b", "A", "a", "B"]), ["A", "a", "b", "B"])
  assert.deepEqual(naturalSort(["b", "a", "A", "B"]), ["a", "A", "b", "B"])
})

test("variant sensitivity distinguishes case", () => {
  assert.notEqual(naturalCompare({ sensitivity: "variant" })("a", "A"), 0)
})

test("descending reverses it", () => {
  assert.deepEqual(naturalSort(["file1", "file10", "file2"], { descending: true }),
    ["file10", "file2", "file1"])
})

test("the comparator can be used directly", () => {
  const cmp = naturalCompare()
  assert.ok(cmp("a2", "a10") < 0)
  assert.ok(cmp("a10", "a2") > 0)
  assert.equal(cmp("a1", "a1"), 0)
})
