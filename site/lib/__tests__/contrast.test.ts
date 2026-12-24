import test from "node:test"
import assert from "node:assert/strict"
import { parseColor, contrastRatio, contrastGrade, meetsAA, compositeOver, readableInk } from "../contrast.ts"

test("color(srgb …) carries 0-1 components, not bytes", () => {
  // Reading these as 0-255 turns white into black and reports ~1.65 for
  // perfectly legible text. Browsers emit this syntax whenever color-mix
  // is involved, so on a themed site it is the common case.
  assert.deepEqual(parseColor("color(srgb 1 1 1)"), { r: 255, g: 255, b: 255, a: 1 })
  assert.deepEqual(parseColor("color(srgb 1 1 1 / 0.55)"), { r: 255, g: 255, b: 255, a: 0.55 })
  assert.ok(Math.abs(contrastRatio("color(srgb 1 1 1)", "#000") - 21) < 0.02)
})

test("parses every shape a browser or stylesheet produces", () => {
  assert.deepEqual(parseColor("#ffffff"), { r: 255, g: 255, b: 255, a: 1 })
  assert.deepEqual(parseColor("#fff"), { r: 255, g: 255, b: 255, a: 1 })
  assert.deepEqual(parseColor("rgb(18, 52, 86)"), { r: 18, g: 52, b: 86, a: 1 })
  assert.deepEqual(parseColor("rgb(18 52 86)"), { r: 18, g: 52, b: 86, a: 1 })
  assert.deepEqual(parseColor("rgb(18 52 86 / 50%)"), { r: 18, g: 52, b: 86, a: 0.5 })
  assert.deepEqual(parseColor("hsl(0 100% 50%)"), { r: 255, g: 0, b: 0, a: 1 })
  assert.deepEqual(parseColor("transparent"), { r: 0, g: 0, b: 0, a: 0 })
})

test("returns null rather than guessing", () => {
  assert.equal(parseColor("not-a-colour"), null)
  assert.equal(parseColor("#ggg"), null, "parseInt yields NaN for bad hex without complaining")
  assert.equal(parseColor("#12345"), null, "five digits is not a hex colour")
  assert.equal(parseColor("rgb(a, b, c)"), null)
  assert.equal(parseColor("hsl(x 1% 2%)"), null)
  assert.ok(Number.isNaN(contrastRatio("nope", "#fff")))
})

test("translucent text is composited before measuring", () => {
  // Comparing it raw claims a contrast the text does not have.
  const r = contrastRatio("rgba(0,0,0,0.5)", "#fff")
  assert.ok(Math.abs(r - 3.98) < 0.1, `expected ~3.98, got ${r}`)
  assert.deepEqual(compositeOver({ r: 0, g: 0, b: 0, a: 0.5 }, { r: 255, g: 255, b: 255, a: 1 }),
    { r: 127.5, g: 127.5, b: 127.5, a: 1 })
})

test("known ratios", () => {
  assert.ok(Math.abs(contrastRatio("#000", "#fff") - 21) < 0.02)
  assert.ok(Math.abs(contrastRatio("#fff", "#fff") - 1) < 0.02)
})

test("grades against the WCAG thresholds", () => {
  assert.equal(contrastGrade("#000", "#fff"), "AAA")
  assert.equal(contrastGrade("#bbb", "#fff"), "Fail")
  assert.equal(meetsAA("#767676", "#fff"), true)
  assert.equal(meetsAA("#949494", "#fff"), false)
  assert.equal(meetsAA("#949494", "#fff", { large: true }), true)
})

test("readableInk keeps white where white is legible", () => {
  // The library's own accent: white on it is 6.05:1, so nothing changes.
  assert.equal(readableInk("#c01c3c"), "#ffffff")
  assert.equal(readableInk("#000000"), "#ffffff")
})

test("readableInk switches to dark ink on light backgrounds", () => {
  // Amber is the case that motivated this: white sits at 1.92:1.
  assert.equal(readableInk("#eab308"), "#15151a")
  assert.equal(readableInk("#38bdf8"), "#15151a")
  assert.equal(readableInk("#ffffff"), "#15151a")
  // The mid-tone that needs a true black rather than a soft one.
  assert.equal(readableInk("#e23e55"), "#09090b")
})

test("readableInk's choice actually clears AA", () => {
  for (const bg of ["#c01c3c", "#e23e55", "#f97316", "#eab308", "#10b981", "#38bdf8", "#8b5cf6"]) {
    const ink = readableInk(bg)
    assert.ok(
      contrastRatio(ink, bg) >= 4.5,
      `${ink} on ${bg} is ${contrastRatio(ink, bg)}, under 4.5`,
    )
  }
})

test("readableInk honours candidate order, not just the best score", () => {
  // Both clear 4.5 on this background; the first listed should win so a
  // brand can state a preference rather than always getting max contrast.
  const bg = "#3b0a16"
  assert.equal(readableInk(bg, { candidates: ["#f6e9ec", "#ffffff"] }), "#f6e9ec")
})

test("readableInk returns the best available rather than failing", () => {
  // Mid-grey clears 4.5 against neither; the better of the two comes back.
  const ink = readableInk("#767676", { candidates: ["#808080", "#8a8a8a"] })
  assert.ok(["#808080", "#8a8a8a"].includes(ink))
})

test("readableInk tolerates a background it cannot parse", () => {
  assert.equal(typeof readableInk("not-a-colour"), "string")
})
