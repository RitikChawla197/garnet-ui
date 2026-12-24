/**
 * Whole minutes remaining, never negative.
 *
 * A countdown that runs past its own deadline and reports "-3 minutes"
 * is worse than one that admits it has overrun: it tells the reader the
 * page is broken as well as the service. This clamps at zero so the
 * caller can show different copy instead of a negative number.
 */
export function minutesUntil(until: Date | number | null, now: number): number | null {
  if (until === null) return null
  const t = until instanceof Date ? until.getTime() : until
  if (!Number.isFinite(t) || !Number.isFinite(now)) return null
  return Math.max(0, Math.ceil((t - now) / 60_000))
}

/**
 * Exponential backoff, capped.
 *
 * A maintenance page that retries on a fixed short interval is a small
 * denial-of-service aimed at a host that is already struggling - and
 * every open tab joins in. Doubling with a ceiling keeps the first check
 * quick and the hundredth harmless.
 */
export function backoffDelay(attempt: number, base: number, max: number): number {
  if (!Number.isFinite(attempt) || !Number.isFinite(base) || !Number.isFinite(max)) return base
  if (attempt < 0) return base
  /* 2 ** a large attempt count is Infinity, and Math.min handles that
     correctly - but only because the cap is applied after, not before. */
  return Math.min(base * 2 ** attempt, max)
}

export interface CountdownPart {
  value: number
  unit: "minute" | "hour" | "day"
}

/**
 * Picks the unit a person would actually say.
 *
 * Formatting everything in minutes is correct arithmetic and useless
 * copy: a three-hour window reads as "in 180 minutes", and an overnight
 * one as "in 12,437 minutes", which tells the reader nothing except that
 * nobody looked at it. Rounds up within the chosen unit for the same
 * reason minutesUntil does - so it never shows a number it has already
 * passed.
 */
export function countdownParts(
  until: Date | number | null,
  now: number,
): CountdownPart | null {
  const mins = minutesUntil(until, now)
  if (mins === null) return null
  if (mins < 60) return { value: mins, unit: "minute" }
  if (mins < 60 * 24) return { value: Math.ceil(mins / 60), unit: "hour" }
  return { value: Math.ceil(mins / (60 * 24)), unit: "day" }
}
