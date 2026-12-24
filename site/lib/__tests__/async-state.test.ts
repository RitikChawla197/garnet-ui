import test from "node:test"
import assert from "node:assert/strict"
import { asyncReducer, initialAsyncState, type AsyncState } from "../async-state.ts"

const start = <T>(s: AsyncState<T>, seq: number) => asyncReducer(s, { type: "start", seq })

test("a run moves to pending and records its sequence", () => {
  const s = start(initialAsyncState<string>(), 1)
  assert.equal(s.status, "pending")
  assert.equal(s.seq, 1)
})

test("the slow first request cannot overwrite the fast second", () => {
  // The whole reason this module exists.
  let s = initialAsyncState<string>()
  s = start(s, 1)                                              // request A
  s = start(s, 2)                                              // request B
  s = asyncReducer(s, { type: "resolve", seq: 2, data: "B" })  // B lands
  assert.equal(s.data, "B")
  s = asyncReducer(s, { type: "resolve", seq: 1, data: "A" })  // A lands late
  assert.equal(s.data, "B")
  assert.equal(s.status, "success")
})

test("a late rejection from a superseded run is ignored too", () => {
  let s = initialAsyncState<string>()
  s = start(s, 1)
  s = start(s, 2)
  s = asyncReducer(s, { type: "resolve", seq: 2, data: "B" })
  s = asyncReducer(s, { type: "reject", seq: 1, error: new Error("A failed") })
  assert.equal(s.status, "success")
  assert.equal(s.error, undefined)
  assert.equal(s.data, "B")
})

test("an out-of-order start cannot revive an older run", () => {
  let s = initialAsyncState<string>()
  s = start(s, 2)
  const before = s.seq
  s = start(s, 1)
  assert.equal(s.seq, before)
})

test("previous data stays visible while refetching, by default", () => {
  // Clearing it makes a list flash empty on every refetch.
  let s = initialAsyncState<string>()
  s = start(s, 1)
  s = asyncReducer(s, { type: "resolve", seq: 1, data: "first" })
  s = start(s, 2)
  assert.equal(s.status, "pending")
  assert.equal(s.data, "first")
})

test("keepPreviousData false clears it on the next run", () => {
  let s = initialAsyncState<string>()
  s = start(s, 1)
  s = asyncReducer(s, { type: "resolve", seq: 1, data: "first" })
  s = asyncReducer(s, { type: "start", seq: 2 }, { keepPreviousData: false })
  assert.equal(s.data, undefined)
})

test("a failed refresh keeps what was on screen", () => {
  let s = initialAsyncState<string>()
  s = start(s, 1)
  s = asyncReducer(s, { type: "resolve", seq: 1, data: "shown" })
  s = start(s, 2)
  s = asyncReducer(s, { type: "reject", seq: 2, error: "boom" })
  assert.equal(s.status, "error")
  assert.equal(s.data, "shown")
  assert.equal(s.error, "boom")
})

test("cancelling settles the status instead of leaving a spinner", () => {
  let s = initialAsyncState<string>()
  s = start(s, 1)
  s = asyncReducer(s, { type: "cancel" })
  assert.equal(s.status, "idle")

  let t = initialAsyncState<string>()
  t = start(t, 1)
  t = asyncReducer(t, { type: "resolve", seq: 1, data: "x" })
  t = start(t, 2)
  t = asyncReducer(t, { type: "cancel" })
  assert.equal(t.status, "success")
  assert.equal(t.data, "x")
})

test("initial data starts in success, not idle", () => {
  assert.equal(initialAsyncState<string>().status, "idle")
  assert.equal(initialAsyncState("seeded").status, "success")
})

test("reset returns to a clean idle state", () => {
  let s = initialAsyncState<string>()
  s = start(s, 3)
  s = asyncReducer(s, { type: "resolve", seq: 3, data: "x" })
  s = asyncReducer(s, { type: "reset" })
  assert.deepEqual(s, { status: "idle", data: undefined, error: undefined, seq: 0 })
})

test("an undefined resolve is still a success, not a silent idle", () => {
  let s = initialAsyncState<undefined>()
  s = start(s, 1)
  s = asyncReducer(s, { type: "resolve", seq: 1, data: undefined })
  assert.equal(s.status, "success")
})
