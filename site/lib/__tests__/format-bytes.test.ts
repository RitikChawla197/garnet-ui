import { test } from "node:test"
import assert from "node:assert/strict"
import { formatBytes } from "../format-bytes.ts"

test("labels the unit honestly", () => {
  // 1024 bytes is a KiB. Dividing by 1024 and writing KB is simply wrong.
  assert.equal(formatBytes(1024), "1.0 KiB")
  assert.equal(formatBytes(1024 * 1024), "1.0 MiB")
  assert.equal(formatBytes(1000, { binary: false }), "1.0 kB")
  assert.equal(formatBytes(1024, { binary: false }), "1.0 kB")
})

test("rounding promotes the unit", () => {
  // 1023.99… KiB at one decimal would print "1024.0 KiB".
  assert.equal(formatBytes(1048575), "1.0 MiB")
  assert.equal(formatBytes(1048000), "1,023.4 KiB")
})

test("whole bytes get no decimals", () => {
  assert.equal(formatBytes(0), "0 B")
  assert.equal(formatBytes(512), "512 B")
  assert.equal(formatBytes(900), "900 B")
})

test("negative sizes are real", () => {
  // A delta or an amount freed. Math.log of a negative is NaN.
  assert.equal(formatBytes(-2048), "-2.0 KiB")
})

test("decimals and spacing are configurable", () => {
  assert.equal(formatBytes(1536, { decimals: 0 }), "2 KiB")
  assert.equal(formatBytes(1536, { decimals: 2 }), "1.50 KiB")
  assert.equal(formatBytes(2048, { space: false }), "2.0KiB")
})

test("non-finite input yields nothing", () => {
  assert.equal(formatBytes(Infinity), "")
  assert.equal(formatBytes(NaN), "")
})
