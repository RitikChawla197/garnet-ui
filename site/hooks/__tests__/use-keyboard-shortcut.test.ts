import { test } from "node:test"
import assert from "node:assert/strict"
import { matchesShortcut, type KeyLike } from "../use-keyboard-shortcut.ts"

/* The matcher is exported separately precisely so it can be tested without
   a DOM. The hook around it is thin; this is where the logic lives. */
const k = (key: string, m: Partial<KeyLike> = {}): KeyLike => ({
  key, code: "", ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...m,
})

test("mod resolves per platform", () => {
  assert.equal(matchesShortcut("mod+k", k("k", { metaKey: true }), true), true)
  assert.equal(matchesShortcut("mod+k", k("k", { ctrlKey: true }), false), true)
})

test("mod requires the other modifier to be up", () => {
  // Otherwise mod+k also fires for ctrl+cmd+k.
  assert.equal(matchesShortcut("mod+k", k("k", { ctrlKey: true }), true), false)
  assert.equal(matchesShortcut("mod+k", k("k", { metaKey: true }), false), false)
  assert.equal(matchesShortcut("mod+k", k("k", { metaKey: true, ctrlKey: true }), true), false)
})

test("a bare key does not match a modified press", () => {
  assert.equal(matchesShortcut("k", k("k"), true), true)
  assert.equal(matchesShortcut("k", k("k", { metaKey: true }), true), false)
})

test("a key that already needs shift does not also require naming it", () => {
  // "?" is shift+/ on most layouts.
  assert.equal(matchesShortcut("?", k("?", { shiftKey: true }), true), true)
  assert.equal(matchesShortcut("shift+?", k("?", { shiftKey: true }), true), true)
  // ...but an unasked-for shift on a letter still disqualifies.
  assert.equal(matchesShortcut("mod+p", k("p", { metaKey: true, shiftKey: true }), true), false)
  assert.equal(matchesShortcut("mod+shift+p", k("p", { metaKey: true, shiftKey: true }), true), true)
})

test("falls back to event.code for non-Latin layouts", () => {
  assert.equal(matchesShortcut("mod+z", k("я", { code: "KeyZ", metaKey: true }), true), true)
})

test("parsing is case-insensitive and rejects modifier-only combos", () => {
  assert.equal(matchesShortcut("MOD+K", k("k", { metaKey: true }), true), true)
  assert.equal(matchesShortcut("mod+k", k("K", { metaKey: true }), true), true)
  assert.equal(matchesShortcut("mod", k("Meta", { metaKey: true }), true), false)
  assert.equal(matchesShortcut("Escape", k("Escape"), true), true)
})
