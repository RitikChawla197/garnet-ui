/**
 * "3 days ago", "in 2 months".
 *
 * Built on Intl.RelativeTimeFormat, which handles the grammar of every
 * locale it supports - including the languages where the plural rule is
 * not simply one-versus-many, and the ones that inflect the unit rather
 * than prefixing a word. A hand-rolled version is English-only no matter
 * how many strings it collects.
 */

export interface RelativeTimeOptions {
  /** Defaults to now. */
  now?: Date | number
  locale?: string | string[]
  /** "long" (3 days ago), "short" (3 days ago), "narrow" (3d ago). */
  style?: "long" | "short" | "narrow"
  /** Use "yesterday" / "tomorrow" where the locale has them. Default true. */
  numeric?: boolean
}

const MINUTE = 60
const HOUR = MINUTE * 60
const DAY = HOUR * 24
const WEEK = DAY * 7

/* Months and years are not a fixed number of seconds. These are the
   average lengths over a 400-year Gregorian cycle, which is the right
   answer for choosing a UNIT - the figure shown is computed from the
   calendar below, not from these. */
const MONTH = 2629746
const YEAR = 31556952

const toDate = (v: Date | number | string): Date =>
  v instanceof Date ? v : typeof v === "number" ? new Date(v) : new Date(v)

/**
 * Whole calendar months between two dates, which is not the same as
 * seconds divided by an average month. From 31 January to 1 March is 29 or
 * 30 days depending on the year; both are "last month", and only counting
 * calendar fields gets that right.
 */
function monthsBetween(from: Date, to: Date): number {
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth())
  /* Not a whole month yet if the day of the month has not come round. */
  if (months > 0 && to.getDate() < from.getDate()) months -= 1
  if (months < 0 && to.getDate() > from.getDate()) months += 1
  return months
}

export function relativeTime(
  value: Date | number | string,
  options: RelativeTimeOptions = {},
): string {
  const { now = Date.now(), locale, style = "long", numeric = true } = options
  const then = toDate(value)
  const base = toDate(now)
  if (Number.isNaN(then.getTime())) return ""

  const rtf = new Intl.RelativeTimeFormat(locale, {
    style,
    /* "auto" is what produces "yesterday" instead of "1 day ago" where the
       locale has a word for it. */
    numeric: numeric ? "auto" : "always",
  })

  const diff = (then.getTime() - base.getTime()) / 1000
  const abs = Math.abs(diff)
  const sign = diff < 0 ? -1 : 1

  if (abs < 45) return rtf.format(Math.round(diff), "second")
  if (abs < 45 * MINUTE) return rtf.format(Math.round(diff / MINUTE), "minute")

  /* Calendar days, not elapsed hours. Two things depend on this:
     a day is 23 or 25 hours across a daylight-saving change, so dividing
     by 86400 misreports the count; and "yesterday" is a property of the
     DATE, not of how many hours have passed. Something from 6pm yesterday
     seen at noon is eighteen hours old and it is still yesterday. */
  const a = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  const b = new Date(then.getFullYear(), then.getMonth(), then.getDate())
  const dayDiff = Math.round((b.getTime() - a.getTime()) / (DAY * 1000))

  /* Same date: say hours however many there are. Different date but very
     recent: still say hours, because "yesterday" for something 40 minutes
     old that happened to cross midnight is worse than useless. */
  if (dayDiff === 0 || abs < 6 * HOUR) {
    return rtf.format(Math.round(diff / HOUR), "hour")
  }

  if (Math.abs(dayDiff) < 6) return rtf.format(dayDiff, "day")

  if (abs < 25 * DAY) return rtf.format(Math.round(diff / WEEK), "week")

  const months = monthsBetween(base, then)
  if (Math.abs(months) < 11) return rtf.format(months || sign, "month")

  const years = Math.trunc(months / 12)
  return rtf.format(years || sign, "year")
}

/** Seconds until the displayed string would change. For a live ticker. */
export function relativeTimeTtl(value: Date | number | string, now: Date | number = Date.now()): number {
  const abs = Math.abs(toDate(value).getTime() - toDate(now).getTime()) / 1000
  if (abs < 45) return 1
  if (abs < 45 * MINUTE) return MINUTE
  if (abs < 22 * HOUR) return HOUR
  return DAY
}
