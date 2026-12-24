export interface ParseOptions<T> {
  /** Returned instead of throwing when the text is not valid JSON. */
  fallback?: T
  /**
   * Strip __proto__ and constructor keys. Default true. Turning this off
   * is only safe for text you produced yourself.
   */
  guardPrototype?: boolean
}

const POLLUTING = new Set(["__proto__", "constructor", "prototype"])

/**
 * JSON.parse that does not throw, and does not let parsed data reach
 * Object.prototype.
 *
 * `JSON.parse('{"__proto__":{"isAdmin":true}}')` is valid JSON. The
 * result looks like an empty object, but merge it into anything with a
 * naive deep-merge and every object in the process gains isAdmin. This
 * is CWE-1321, and it has shipped in lodash, minimist and jQuery among
 * others. A reviver that drops those keys closes it at the parse, which
 * is the one place every path goes through.
 */
export function safeParse<T = unknown>(
  text: string | null | undefined,
  options: ParseOptions<T> = {},
): T | undefined {
  const { fallback, guardPrototype = true } = options
  if (typeof text !== "string" || text.trim() === "") return fallback

  try {
    const parsed = JSON.parse(
      text,
      guardPrototype
        ? function (key, value) {
            /* Returning undefined from a reviver deletes the key, so the
               dangerous name never reaches an object at all. */
            if (POLLUTING.has(key)) return undefined
            return value
          }
        : undefined,
    )
    return parsed as T
  } catch {
    return fallback
  }
}

/** True when the text parses. Does not tell you what it parsed to. */
export function isValidJson(text: string): boolean {
  if (typeof text !== "string" || text.trim() === "") return false
  try {
    JSON.parse(text)
    return true
  } catch {
    return false
  }
}

export interface StringifyOptions {
  indent?: number
  /** Replaces a value that cannot be serialised. Default "[Circular]". */
  circular?: string
}

/**
 * JSON.stringify that survives the two values which make it throw.
 *
 * A circular reference and a BigInt both throw, and both turn up in the
 * place stringify is most often used - a catch block writing a log line.
 * Losing the log to a second error is worse than losing one field.
 */
export function safeStringify(
  value: unknown,
  options: StringifyOptions = {},
): string {
  const { indent, circular = "[Circular]" } = options
  const seen = new WeakSet<object>()
  try {
    return JSON.stringify(
      value,
      (_key, val) => {
        if (typeof val === "bigint") return `${val}n`
        if (typeof val === "object" && val !== null) {
          if (seen.has(val)) return circular
          seen.add(val)
        }
        return val
      },
      indent,
    )
  } catch {
    return String(value)
  }
}
