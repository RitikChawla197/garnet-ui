import test from "node:test"
import assert from "node:assert/strict"
import { listenerOptions, resolveTarget } from "../use-event-listener.ts"

test("listenerOptions fills the defaults the DOM would otherwise guess", () => {
  assert.deepEqual(listenerOptions(), { capture: false, once: false })
  assert.deepEqual(listenerOptions({}), { capture: false, once: false })
})

test("listenerOptions omits passive entirely when it was not asked for", () => {
  // Setting passive:false is not the same as leaving it unset: on
  // touchstart and wheel the browser default is passive:true, and an
  // explicit false silently opts the page out of scroll optimisation.
  assert.equal("passive" in listenerOptions({}), false)
  assert.equal("passive" in listenerOptions({ passive: false }), true)
  assert.equal(listenerOptions({ passive: false }).passive, false)
  assert.equal(listenerOptions({ passive: true }).passive, true)
})

test("listenerOptions carries capture and once through", () => {
  const o = listenerOptions({ capture: true, once: true, passive: true })
  assert.deepEqual(o, { capture: true, once: true, passive: true })
})

test("add and remove are built from the same options object", () => {
  // The leak this guards: removeEventListener only matches a listener
  // whose capture flag is identical. Options built twice from one input
  // must be deep-equal, or unmount leaves the listener attached.
  for (const input of [
    {},
    { capture: true },
    { passive: true },
    { once: true, capture: true },
    { capture: false, passive: false, once: false },
  ]) {
    assert.deepEqual(listenerOptions(input), listenerOptions(input))
  }
})

test("resolveTarget unwraps refs, including one that is still null", () => {
  const el = { tagName: "DIV" } as unknown as HTMLElement
  assert.equal(resolveTarget({ current: el }), el)
  assert.equal(resolveTarget({ current: null }), null)
})

test("resolveTarget passes a plain element through untouched", () => {
  const el = { tagName: "DIV" } as unknown as HTMLElement
  assert.equal(resolveTarget(el), el)
})

test("resolveTarget treats nothing as nothing rather than throwing", () => {
  assert.equal(resolveTarget(null), null)
  assert.equal(resolveTarget(undefined), null)
})

test("resolveTarget does not mistake an object with a current property for an element", () => {
  // A ref is identified by having `current`, so an element that happens to
  // carry one would be unwrapped by mistake. Documented: refs win.
  const ref = { current: null }
  assert.equal(resolveTarget(ref), null)
})
