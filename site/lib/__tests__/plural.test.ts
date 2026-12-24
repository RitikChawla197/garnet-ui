import { test } from "node:test"
import assert from "node:assert/strict"
import { plural, pluralize, ordinal } from "../plural.ts"

test("the English case", () => {
  assert.equal(pluralize(1, "file", undefined, { locale: "en" }), "1 file")
  assert.equal(pluralize(3, "file", undefined, { locale: "en" }), "3 files")
  assert.equal(pluralize(0, "file", undefined, { locale: "en" }), "0 files")
  assert.equal(pluralize(1, "entry", "entries", { locale: "en" }), "1 entry")
  assert.equal(pluralize(2, "entry", "entries", { locale: "en" }), "2 entries")
})

test("languages with more than two forms", () => {
  // n === 1 ? a : b cannot express this. Polish has one/few/many.
  const pl = { one: "# plik", few: "# pliki", many: "# plików", other: "# pliku" }
  assert.equal(plural(1, pl, { locale: "pl" }), "1 plik")
  assert.equal(plural(2, pl, { locale: "pl" }), "2 pliki")
  assert.equal(plural(5, pl, { locale: "pl" }), "5 plików")
  // Russian: 21 takes the singular form, 22 the few form.
  const ru = { one: "# файл", few: "# файла", many: "# файлов", other: "# файла" }
  assert.equal(plural(21, ru, { locale: "ru" }), "21 файл")
  assert.equal(plural(22, ru, { locale: "ru" }), "22 файла")
  assert.equal(plural(25, ru, { locale: "ru" }), "25 файлов")
})

test("falls back to other rather than rendering undefined", () => {
  // A locale can select a category the caller did not supply.
  assert.equal(plural(2, { other: "# items" }, { locale: "pl" }), "2 items")
  assert.ok(!plural(5, { one: "# x", other: "# y" }, { locale: "ru" }).includes("undefined"))
})

test("count can be substituted with formatted text", () => {
  assert.equal(plural(1200, { one: "# file", other: "# files" }, { locale: "en", count: "1.2k" }), "1.2k files")
})

test("ordinals", () => {
  assert.deepEqual([1, 2, 3, 4, 11, 21, 22, 23].map((n) => ordinal(n, "en")),
    ["1st", "2nd", "3rd", "4th", "11th", "21st", "22nd", "23rd"])
})

test("ordinal gets the English teens right, where n % 10 fails", () => {
  // 11, 12, 13 are the cases a modulo-based version prints as
  // 11st, 12nd, 13rd.
  assert.equal(ordinal(1), "1st")
  assert.equal(ordinal(2), "2nd")
  assert.equal(ordinal(3), "3rd")
  assert.equal(ordinal(4), "4th")
  assert.equal(ordinal(11), "11th")
  assert.equal(ordinal(12), "12th")
  assert.equal(ordinal(13), "13th")
  assert.equal(ordinal(21), "21st")
  assert.equal(ordinal(22), "22nd")
  assert.equal(ordinal(23), "23rd")
  assert.equal(ordinal(101), "101st")
  assert.equal(ordinal(111), "111th")
})

test("ordinal takes a bare locale, as it always did", () => {
  assert.equal(ordinal(1, "en-US"), "1st")
  assert.equal(ordinal(3, ["en-GB"]), "3rd")
})

test("ordinal uses supplied suffixes rather than inventing them", () => {
  // French: 1er, then 2e for everything after. Intl supplies the
  // category; the words have to come from the caller.
  const fr = { locale: "fr-FR", suffixes: { one: "er", other: "e" } }
  assert.equal(ordinal(1, fr), "1er")
  assert.equal(ordinal(2, fr), "2e")
  assert.equal(ordinal(21, fr), "21e")
})

test("ordinal falls back to the other form for an unsupplied category", () => {
  const sparse = { suffixes: { other: "." } }
  assert.equal(ordinal(1, sparse), "1.")
  assert.equal(ordinal(2, sparse), "2.")
})

test("ordinal with an empty suffix map returns the bare number, not undefined", () => {
  assert.equal(ordinal(7, { suffixes: {} }), "7")
})
