/**
 * URL slugs from arbitrary text.
 *
 * Accents are decomposed rather than mapped from a table, so "Zürich"
 * becomes "zurich" without needing an entry per character - and any script
 * that decomposes gets the same treatment for free.
 */

export interface SlugOptions {
  /** Separator between words. */
  sep?: string
  /** Cut to this many characters, never mid-word. */
  maxLength?: number
  /** Keep case instead of lowercasing. */
  preserveCase?: boolean
}

/* German, Scandinavian and a few others do not decompose into a base letter
   plus a mark, so they need naming explicitly. */
const SPECIAL: Record<string, string> = {
  ß: "ss", æ: "ae", Æ: "ae", ø: "o", Ø: "o", å: "a", Å: "a",
  đ: "d", Đ: "d", ð: "d", Ð: "d", þ: "th", Þ: "th", ł: "l", Ł: "l",
}

export function slugify(input: string, opts: SlugOptions = {}): string {
  const { sep = "-", maxLength, preserveCase = false } = opts

  let s = input.trim()
  s = s.replace(/[\u00df\u00e6\u00c6\u00f8\u00d8\u00e5\u00c5\u0111\u0110\u00f0\u00d0\u00fe\u00de\u0142\u0141]/g, (c) => SPECIAL[c] ?? c)
  // NFD splits a letter from its accent; stripping the combining marks then
  // leaves the base letter behind.
  s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  if (!preserveCase) s = s.toLowerCase()
  s = s.replace(/[^a-zA-Z0-9]+/g, sep)
  // Collapse runs and trim the separator off both ends.
  const esc = sep.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  s = s.replace(new RegExp(`${esc}{2,}`, "g"), sep)
  s = s.replace(new RegExp(`^${esc}|${esc}$`, "g"), "")

  if (maxLength && s.length > maxLength) {
    s = s.slice(0, maxLength)
    // Never end mid-word: drop back to the last separator if there is one.
    const cut = s.lastIndexOf(sep)
    if (cut > 0) s = s.slice(0, cut)
    s = s.replace(new RegExp(`${esc}$`), "")
  }
  return s
}

/** Appends -2, -3 and so on until the slug is not in `taken`. */
export function uniqueSlug(base: string, taken: Iterable<string>, opts: SlugOptions = {}): string {
  const sep = opts.sep ?? "-"
  const set = new Set(taken)
  const root = slugify(base, opts)
  if (!set.has(root)) return root
  let n = 2
  while (set.has(`${root}${sep}${n}`)) n++
  return `${root}${sep}${n}`
}
