import { test } from "node:test"
import assert from "node:assert/strict"
import { pageSlots } from "../pagination.ts"

test("the row is the same length on every page", () => {
  // The buttons must not shift under the cursor between clicks.
  const widths = [1, 2, 3, 5, 10, 25, 45, 49, 50].map((p) => pageSlots(p, 50).length)
  assert.deepEqual([...new Set(widths)], [7])
})

test("widens near an edge instead of collapsing", () => {
  // At page 1 the sibling window runs backwards and yields nothing.
  assert.deepEqual(pageSlots(1, 50), [1, 2, 3, 4, 5, "gap", 50])
  assert.deepEqual(pageSlots(50, 50), [1, "gap", 46, 47, 48, 49, 50])
  assert.deepEqual(pageSlots(25, 50), [1, "gap", 24, 25, 26, "gap", 50])
})

test("shows every page when there are few", () => {
  assert.deepEqual(pageSlots(3, 5), [1, 2, 3, 4, 5])
})

test("never draws a gap that hides a single page", () => {
  const slots = pageSlots(4, 50)
  const hidesOne = slots.some(
    (s, i) =>
      s === "gap" &&
      typeof slots[i - 1] === "number" &&
      typeof slots[i + 1] === "number" &&
      (slots[i + 1] as number) - (slots[i - 1] as number) === 2,
  )
  assert.equal(hidesOne, false)
})

test("clamps an out-of-range current page", () => {
  assert.deepEqual(pageSlots(99, 50), pageSlots(50, 50))
  assert.deepEqual(pageSlots(0, 50), pageSlots(1, 50))
})

test("width holds with other sibling counts", () => {
  const widths = [1, 4, 9, 20, 40].map((p) => pageSlots(p, 40, { siblings: 2 }).length)
  assert.deepEqual([...new Set(widths)], [9])
})
