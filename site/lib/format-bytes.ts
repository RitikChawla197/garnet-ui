/**
 * Formats a byte count.
 *
 * The thing almost every implementation gets wrong is the unit. Dividing
 * by 1024 and labelling the result "KB" is incorrect: 1024 bytes is a KiB.
 * Either divide by 1000 and say kB, or divide by 1024 and say KiB. This
 * does both properly and defaults to the binary one, because that is what
 * a file size on disk actually is.
 */

export interface FormatBytesOptions {
  /** true: 1024-based, KiB/MiB. false: 1000-based, kB/MB. Default true. */
  binary?: boolean
  /** Decimal places. Default 1, dropped for whole bytes. */
  decimals?: number
  locale?: string | string[]
  /** Put a space between the number and the unit. Default true. */
  space?: boolean
}

const BINARY = ["B", "KiB", "MiB", "GiB", "TiB", "PiB", "EiB"]
const DECIMAL = ["B", "kB", "MB", "GB", "TB", "PB", "EB"]

export function formatBytes(bytes: number, options: FormatBytesOptions = {}): string {
  const { binary = true, decimals = 1, locale, space = true } = options

  if (!Number.isFinite(bytes)) return ""
  const units = binary ? BINARY : DECIMAL
  const step = binary ? 1024 : 1000
  const gap = space ? " " : ""

  /* Negative sizes are real - a delta, a freed amount - and flooring the
     log of a negative gives NaN, so the sign is handled separately. */
  const neg = bytes < 0
  let n = Math.abs(bytes)

  if (n < 1) return `${neg && n !== 0 ? "-" : ""}${n === 0 ? 0 : n}${gap}${units[0]}`

  let i = Math.floor(Math.log(n) / Math.log(step))
  i = Math.min(i, units.length - 1)
  n = n / Math.pow(step, i)

  /* Rounding can push the value up a unit: 1023.9 KiB at one decimal is
     "1024.0 KiB", which should read "1.0 MiB". */
  const rounded = Number(n.toFixed(i === 0 ? 0 : decimals))
  if (rounded >= step && i < units.length - 1) {
    n = rounded / step
    i += 1
  } else {
    n = rounded
  }

  const text = n.toLocaleString(locale, {
    minimumFractionDigits: i === 0 ? 0 : decimals,
    maximumFractionDigits: i === 0 ? 0 : decimals,
  })
  return `${neg ? "-" : ""}${text}${gap}${units[i]}`
}
