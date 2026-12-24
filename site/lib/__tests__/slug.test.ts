import { test } from "node:test"
import assert from "node:assert/strict"
import { slugify, uniqueSlug } from "../slug.ts"

test("decomposes accents rather than mapping them", () => {
  // NFD plus stripping combining marks handles scripts nobody listed.
  assert.equal(slugify("Zürich Café"), "zurich-cafe")
  assert.equal(slugify("Łódź"), "lodz")
})

test("names the characters that do not decompose", () => {
  // ß, æ, ø have no base letter to fall back to.
  assert.equal(slugify("Straße"), "strasse")
  assert.equal(slugify("Ærø Øst"), "aero-ost")
})

test("collapses and trims separators", () => {
  assert.equal(slugify("a   ---  b"), "a-b")
  assert.equal(slugify("--hi--"), "hi")
  assert.equal(slugify("Hello, World!"), "hello-world")
  assert.equal(slugify("a b c", { sep: "_" }), "a_b_c")
})

test("truncation never cuts mid-word", () => {
  assert.equal(slugify("the quick brown fox", { maxLength: 13 }), "the-quick")
})

test("uniqueSlug skips what is taken", () => {
  assert.equal(uniqueSlug("post", ["post"]), "post-2")
  assert.equal(uniqueSlug("post", ["post", "post-2"]), "post-3")
})
