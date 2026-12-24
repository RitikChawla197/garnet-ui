/**
 * Colour parsing and WCAG contrast.
 *
 * Written after getting this wrong by hand: a checker that reads the
 * numbers in `color(srgb 1 1 1 / 0.55)` as 0-255 turns white into black
 * and reports a 1.65 ratio for perfectly legible text. Modern browsers
 * return that syntax from getComputedStyle whenever color-mix is in play,
 * which on a themed site is most of the time.
 */

export interface Rgba {
  r: number
  g: number
  b: number
  /** 0 to 1. */
  a: number
}

const clamp255 = (n: number) => (n < 0 ? 0 : n > 255 ? 255 : n)
const pct = (v: string) => (v.trim().endsWith("%") ? parseFloat(v) / 100 : parseFloat(v))

function fromHsl(h: number, s: number, l: number, a: number): Rgba {
  h = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x]
    : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255, a }
}

/**
 * Accepts every shape a browser or stylesheet realistically produces:
 * #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba() in comma or space syntax,
 * hsl()/hsla(), color(srgb ...), and the keywords transparent, white and
 * black. Returns null rather than guessing.
 */
/* Any branch returning a component that is not a number has failed to
   parse, whatever it thinks. */
const finite = (c: Rgba | null): Rgba | null =>
  c && Number.isFinite(c.r) && Number.isFinite(c.g) && Number.isFinite(c.b) && Number.isFinite(c.a)
    ? c
    : null

export function parseColor(input: string | Rgba | null | undefined): Rgba | null {
  if (!input) return null
  if (typeof input !== "string") return input

  const c = input.trim().toLowerCase()
  if (c === "transparent") return { r: 0, g: 0, b: 0, a: 0 }
  if (c === "white") return { r: 255, g: 255, b: 255, a: 1 }
  if (c === "black") return { r: 0, g: 0, b: 0, a: 1 }

  if (c.startsWith("#")) {
    const h = c.slice(1)
    /* parseInt returns NaN for a non-hex digit without complaining, so a
       typo like #ggg would otherwise parse into an object full of NaN and
       score as a colour. */
    if (!/^[0-9a-f]+$/.test(h)) return null
    const ex = (i: number, n: number) =>
      parseInt(n === 1 ? h[i] + h[i] : h.slice(i * 2, i * 2 + 2), 16)
    if (h.length === 3 || h.length === 4) {
      return finite({ r: ex(0, 1), g: ex(1, 1), b: ex(2, 1), a: h.length === 4 ? ex(3, 1) / 255 : 1 })
    }
    if (h.length === 6 || h.length === 8) {
      return finite({ r: ex(0, 2), g: ex(1, 2), b: ex(2, 2), a: h.length === 8 ? ex(3, 2) / 255 : 1 })
    }
    return null
  }

  /* color(srgb …) carries 0-1 components, not 0-255. Reading them as
     bytes is the mistake this file exists to stop. */
  let m = c.match(/^color\(\s*srgb\s+([\d.eE+-]+)\s+([\d.eE+-]+)\s+([\d.eE+-]+)(?:\s*\/\s*([\d.%]+))?\s*\)$/)
  if (m) {
    return finite({
      r: clamp255(parseFloat(m[1]) * 255),
      g: clamp255(parseFloat(m[2]) * 255),
      b: clamp255(parseFloat(m[3]) * 255),
      a: m[4] === undefined ? 1 : pct(m[4]),
    })
  }

  m = c.match(/^rgba?\(([^)]+)\)$/)
  if (m) {
    const parts = m[1].split(/[,/\s]+/).filter(Boolean)
    if (parts.length < 3) return null
    const ch = (v: string) => clamp255(v.endsWith("%") ? (parseFloat(v) / 100) * 255 : parseFloat(v))
    return finite({ r: ch(parts[0]), g: ch(parts[1]), b: ch(parts[2]), a: parts[3] === undefined ? 1 : pct(parts[3]) })
  }

  m = c.match(/^hsla?\(([^)]+)\)$/)
  if (m) {
    const parts = m[1].split(/[,/\s]+/).filter(Boolean)
    if (parts.length < 3) return null
    return finite(fromHsl(parseFloat(parts[0]), pct(parts[1]), pct(parts[2]), parts[3] === undefined ? 1 : pct(parts[3])))
  }

  return null
}

/** Paints a translucent colour onto an opaque one. */
export function compositeOver(fg: Rgba, bg: Rgba): Rgba {
  const a = fg.a
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  }
}

export function relativeLuminance(c: Rgba): number {
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b)
}

/**
 * WCAG 2 contrast ratio, 1 to 21.
 *
 * A translucent foreground is composited onto the background first.
 * Comparing it without doing so reports a contrast the text does not
 * actually have, which is how 40%-opacity grey passes a checker and fails
 * a reader.
 */
export function contrastRatio(fg: string | Rgba, bg: string | Rgba): number {
  const f = parseColor(fg)
  const b = parseColor(bg)
  if (!f || !b) return NaN
  const base = b.a < 1 ? compositeOver(b, { r: 255, g: 255, b: 255, a: 1 }) : b
  const front = f.a < 1 ? compositeOver(f, base) : f
  const L1 = relativeLuminance(front)
  const L2 = relativeLuminance(base)
  const hi = Math.max(L1, L2)
  const lo = Math.min(L1, L2)
  return (hi + 0.05) / (lo + 0.05)
}

export interface LevelOptions {
  /** 18.66px bold or 24px regular and up. */
  large?: boolean
}

export const meetsAA = (fg: string | Rgba, bg: string | Rgba, o: LevelOptions = {}) =>
  contrastRatio(fg, bg) >= (o.large ? 3 : 4.5)

export const meetsAAA = (fg: string | Rgba, bg: string | Rgba, o: LevelOptions = {}) =>
  contrastRatio(fg, bg) >= (o.large ? 4.5 : 7)

/** "AAA", "AA", "AA Large" or "Fail", for showing next to a swatch. */
export function contrastGrade(fg: string | Rgba, bg: string | Rgba): string {
  const r = contrastRatio(fg, bg)
  if (Number.isNaN(r)) return "Unknown"
  if (r >= 7) return "AAA"
  if (r >= 4.5) return "AA"
  if (r >= 3) return "AA Large"
  return "Fail"
}

export interface InkOptions {
  /** Candidates, best-looking first. The first that clears `min` wins. */
  candidates?: string[]
  /** Minimum ratio to accept. Default 4.5 (AA for body-sized text). */
  min?: number
}

/**
 * Picks a readable text colour to sit on a background.
 *
 * This is the bug behind every themeable button component: the label is
 * hardcoded white because the default brand colour happened to be dark,
 * and then a theme picker offers amber, where white text lands at 1.9:1.
 * Nothing in the component changed, and it became unreadable anyway.
 *
 * Tries the candidates in order and takes the first that clears `min`, so
 * a brand's preferred ink is kept wherever it is legible. If none clears
 * it, the highest-contrast candidate is returned rather than a failure -
 * an unreadable button is worse than an off-brand one.
 */
export function readableInk(background: string | Rgba, options: InkOptions = {}): string {
  /* Three, not two. A mid-tone like #e23e55 leaves white at 4.16 and a
     soft near-black at 4.38 - both under AA - and only a true black
     clears it. Softer inks are preferred where they work. */
  const { candidates = ["#ffffff", "#15151a", "#09090b"], min = 4.5 } = options
  if (!candidates.length) return "#ffffff"

  let best = candidates[0]
  let bestRatio = -1

  for (const ink of candidates) {
    const ratio = contrastRatio(ink, background)
    if (ratio >= min) return ink
    if (ratio > bestRatio) {
      bestRatio = ratio
      best = ink
    }
  }
  return best
}
