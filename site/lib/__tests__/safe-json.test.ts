import test from "node:test"
import assert from "node:assert/strict"
import { safeParse, isValidJson, safeStringify } from "../safe-json.ts"

test("safeParse returns the value for valid JSON", () => {
  assert.deepEqual(safeParse<{ a: number }>('{"a":1}'), { a: 1 })
  assert.deepEqual(safeParse('[1,2,3]'), [1, 2, 3])
})

test("safeParse returns the fallback instead of throwing", () => {
  assert.equal(safeParse("not json", { fallback: null }), null)
  assert.deepEqual(safeParse("{broken", { fallback: {} }), {})
  assert.equal(safeParse("", { fallback: "empty" }), "empty")
  assert.equal(safeParse(null, { fallback: "nullish" }), "nullish")
  assert.equal(safeParse(undefined, { fallback: "nullish" }), "nullish")
})

test("a __proto__ key never reaches the parsed object", () => {
  // Valid JSON, and the reason this module exists.
  const parsed = safeParse<Record<string, unknown>>('{"__proto__":{"isAdmin":true},"ok":1}')
  assert.deepEqual(parsed, { ok: 1 })
  assert.equal(Object.prototype.hasOwnProperty.call(parsed, "__proto__"), false)
})

test("parsing cannot pollute Object.prototype through a naive merge", () => {
  // The actual exploit: parse, then deep-merge into a target.
  const merge = (target: Record<string, unknown>, src: Record<string, unknown>) => {
    for (const k of Object.keys(src)) {
      const v = src[k]
      if (v && typeof v === "object" && !Array.isArray(v)) {
        target[k] = merge((target[k] as Record<string, unknown>) ?? {}, v as Record<string, unknown>)
      } else {
        target[k] = v
      }
    }
    return target
  }
  const hostile = safeParse<Record<string, unknown>>('{"__proto__":{"polluted":"yes"}}')
  merge({}, hostile ?? {})
  assert.equal(({} as Record<string, unknown>).polluted, undefined)
  assert.equal(Object.prototype.hasOwnProperty.call(Object.prototype, "polluted"), false)
})

test("constructor and prototype keys are dropped too", () => {
  const parsed = safeParse<Record<string, unknown>>(
    '{"constructor":{"prototype":{"bad":1}},"keep":2}',
  )
  assert.deepEqual(parsed, { keep: 2 })
})

test("the guard can be turned off for text you produced yourself", () => {
  const parsed = safeParse<Record<string, unknown>>('{"constructor":"mine"}', {
    guardPrototype: false,
  })
  assert.equal(parsed?.constructor, "mine")
})

test("ordinary keys that merely look alarming survive", () => {
  assert.deepEqual(safeParse('{"protoType":1,"_proto_":2,"construct":3}'), {
    protoType: 1,
    _proto_: 2,
    construct: 3,
  })
})

test("isValidJson reports parseability without returning the value", () => {
  assert.equal(isValidJson('{"a":1}'), true)
  assert.equal(isValidJson("[]"), true)
  assert.equal(isValidJson("nope"), false)
  assert.equal(isValidJson(""), false)
})

test("safeStringify survives a circular reference", () => {
  const a: Record<string, unknown> = { name: "a" }
  a.self = a
  const out = safeStringify(a)
  assert.match(out, /"name":"a"/)
  assert.match(out, /\[Circular\]/)
})

test("safeStringify survives a BigInt, which JSON.stringify throws on", () => {
  assert.throws(() => JSON.stringify({ n: 1n }))
  assert.match(safeStringify({ n: 1n }), /"1n"/)
})

test("safeStringify honours indentation", () => {
  assert.match(safeStringify({ a: 1 }, { indent: 2 }), /\n {2}"a": 1/)
})
