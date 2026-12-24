/**
 * Durations, in and out of the notations people actually type.
 *
 * Everything is in minutes. Seconds are deliberately not supported: a field
 * that accepts "90" has to decide whether that is ninety minutes or ninety
 * seconds, and every product that tried to support both guessed wrong for
 * somebody.
 */

export interface ParseDurationOptions {
  /** Clamp the result. Omit either end to leave it unbounded. */
  min?: number
  max?: number
  /** Round to the nearest multiple of this many minutes. */
  step?: number
}

/* Longest alternative first. Regex alternation is ordered, so a leading
   `d` would match the "d" of "days" and leave "ays" behind, which the
   strict-residue check below then rejects as junk. */
const UNIT = /(\d+(?:\.\d+)?)\s*(hours|hour|hrs|hr|h|minutes|minute|mins|min|m|days|day|d)/gi

const PER: Record<string, number> = {
  m: 1, min: 1, mins: 1, minute: 1, minutes: 1,
  h: 60, hr: 60, hrs: 60, hour: 60, hours: 60,
  d: 1440, day: 1440, days: 1440,
}

/**
 * Accepts "1h 30m", "90", "1:30", "1.5h", "2 days". Returns minutes, or
 * null when the input means nothing - never 0, because 0 is a valid
 * duration and a caller cannot tell it apart from failure.
 */
export function parseDuration(input: string, opts: ParseDurationOptions = {}): number | null {
  const raw = input.trim().toLowerCase()
  if (!raw) return null

  let minutes: number | null = null

  // 1:30 and 01:30 - colon notation is hours and minutes, never minutes
  // and seconds, for the reason given at the top of this file.
  const colon = /^(\d{1,3}):([0-5]\d)$/.exec(raw)
  if (colon) {
    minutes = +colon[1] * 60 + +colon[2]
  } else if (/^\d+(\.\d+)?$/.test(raw)) {
    // A bare number is minutes.
    minutes = +raw
  } else {
    UNIT.lastIndex = 0
    let total = 0
    let matched = false
    let m: RegExpExecArray | null
    while ((m = UNIT.exec(raw))) {
      matched = true
      total += +m[1] * PER[m[2]]
    }
    // Reject "1h banana 30m" rather than silently taking the parts it liked.
    const consumed = raw.replace(UNIT, "").replace(/[\s,and]+/g, "")
    if (!matched || consumed) return null
    minutes = total
  }

  if (minutes === null || !Number.isFinite(minutes) || minutes < 0) return null

  if (opts.step && opts.step > 0) minutes = Math.round(minutes / opts.step) * opts.step
  if (opts.min !== undefined) minutes = Math.max(opts.min, minutes)
  if (opts.max !== undefined) minutes = Math.min(opts.max, minutes)
  return minutes
}

/** 90 becomes "1h 30m". 60 becomes "1h", not "1h 0m". */
export function formatDuration(minutes: number, opts: { long?: boolean } = {}): string {
  if (!Number.isFinite(minutes) || minutes < 0) return ""
  const total = Math.round(minutes)
  const d = Math.floor(total / 1440)
  const h = Math.floor((total % 1440) / 60)
  const m = total % 60

  const parts: string[] = []
  const unit = (n: number, short: string, long: string) =>
    opts.long ? `${n} ${long}${n === 1 ? "" : "s"}` : `${n}${short}`

  if (d) parts.push(unit(d, "d", "day"))
  if (h) parts.push(unit(h, "h", "hour"))
  // Zero only appears when it is the whole value, never as a trailing "0m".
  if (m || !parts.length) parts.push(unit(m, "m", "minute"))
  return parts.join(" ")
}
