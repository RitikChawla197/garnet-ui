import test from "node:test"
import assert from "node:assert/strict"
import { isControlled, resolveChange } from "../use-controllable-state.ts"

test("a present value means controlled", () => {
  assert.equal(isControlled("hello"), true)
  assert.equal(isControlled(0), true)
  assert.equal(isControlled(false), true)
  assert.equal(isControlled(""), true)
})

test("null is controlled, not absent", () => {
  // A parent can legitimately hold null. Treating it as "no value" is
  // why a cleared select silently reverts to its internal state.
  assert.equal(isControlled(null), true)
})

test("only undefined means uncontrolled", () => {
  assert.equal(isControlled(undefined), false)
})

test("NaN counts as controlled", () => {
  // Not equal to itself, which trips comparisons written with ===.
  assert.equal(isControlled(NaN), true)
})

test("an updater function resolves against the current value", () => {
  const d = resolveChange((n: number) => n + 1, 5, false)
  assert.equal(d.value, 6)
  assert.equal(d.writeInternal, true)
  assert.equal(d.notify, true)
})

test("a plain value is used as given", () => {
  assert.equal(resolveChange(9, 5, false).value, 9)
})

test("setting the value it already has does nothing at all", () => {
  // Firing onChange here is how a parent ends up in a render loop.
  const d = resolveChange(5, 5, false)
  assert.deepEqual(d, { value: 5, writeInternal: false, notify: false })
  const viaUpdater = resolveChange((n: number) => n, 5, false)
  assert.equal(viaUpdater.notify, false)
})

test("while controlled the internal copy is never written", () => {
  const d = resolveChange(9, 5, true)
  assert.equal(d.writeInternal, false)
  // but the parent is still told, or nothing can ever change
  assert.equal(d.notify, true)
})

test("while uncontrolled both happen", () => {
  const d = resolveChange(9, 5, false)
  assert.equal(d.writeInternal, true)
  assert.equal(d.notify, true)
})

test("NaN to NaN is a no-op, which === would get wrong", () => {
  // Object.is(NaN, NaN) is true; NaN === NaN is false, so a hand-rolled
  // equality check fires onChange forever.
  assert.equal(resolveChange(NaN, NaN, false).notify, false)
})

test("positive and negative zero are treated as a change", () => {
  // Object.is(-0, 0) is false, which is the correct answer for a value
  // a user can observe the sign of.
  assert.equal(resolveChange(-0, 0, false).notify, true)
})

test("a function value can still be stored via the updater form", () => {
  const fn = () => "stored"
  const d = resolveChange(() => fn, null as unknown as () => string, false)
  assert.equal(d.value, fn)
})
