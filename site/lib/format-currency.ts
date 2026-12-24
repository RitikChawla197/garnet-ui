export interface CurrencyOptions {
  /** Defaults to the reader's locale. Note this is NOT the currency. */
  locale?: string
  /** "symbol" ($1,234), "code" (USD 1,234), "name" (1,234 US dollars). */
  display?: "symbol" | "narrowSymbol" | "code" | "name"
  /** Drop the fraction entirely, for summary figures. */
  whole?: boolean
  /** Shown when the amount is not a finite number. Default "—". */
  fallback?: string
}

/**
 * How many decimal places this currency actually has.
 *
 * Most are 2, but JPY and KRW have none and BHD, KWD, IQD, OMR and TND
 * have three. Asked of Intl rather than kept in a table here, so it does
 * not drift as ISO 4217 changes.
 */
export function minorUnitExponent(currency: string, locale?: string): number {
  try {
    const resolved = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).resolvedOptions()
    return resolved.maximumFractionDigits ?? 2
  } catch {
    /* An unknown or malformed code. Two is the common case and keeps the
       conversion helpers total rather than throwing mid-checkout. */
    return 2
  }
}

/**
 * Converts an integer amount in the currency's smallest unit to a
 * major-unit number.
 *
 * Nearly every payment API hands you minor units - Stripe's `amount`,
 * for instance - and nearly every app divides by 100. That is wrong for
 * every currency that is not two-decimal: ¥1000 becomes ¥10, and 1000
 * Bahraini fils becomes 10 dinars rather than 1.
 */
export function fromMinorUnits(minor: number, currency: string): number {
  if (!Number.isFinite(minor)) return NaN
  const exp = minorUnitExponent(currency)
  return minor / 10 ** exp
}

/** The inverse: a major-unit amount as an integer of minor units. */
export function toMinorUnits(major: number, currency: string): number {
  if (!Number.isFinite(major)) return NaN
  const exp = minorUnitExponent(currency)
  /* Rounded, not truncated. 19.99 * 100 is 1998.9999999999998 in binary
     floating point, and truncating that bills the customer a cent less. */
  return Math.round(major * 10 ** exp)
}

/**
 * Formats a money amount given in MAJOR units.
 *
 * The locale and the currency are separate arguments because they are
 * separate things: a German reader looking at a dollar price should see
 * 1.234,56 $, not $1,234.56. Passing one and letting the other be
 * inferred is how a price ends up formatted for the wrong country.
 */
export function formatCurrency(
  amount: number,
  currency: string,
  options: CurrencyOptions = {},
): string {
  const { locale, display = "symbol", whole = false, fallback = "\u2014" } = options
  if (!Number.isFinite(amount)) return fallback

  const digits = whole ? 0 : undefined
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: display,
      ...(digits !== undefined
        ? { minimumFractionDigits: 0, maximumFractionDigits: 0 }
        : {}),
    }).format(amount)
  } catch {
    return fallback
  }
}

/** Formats an amount that arrived in minor units, in one step. */
export function formatMinorUnits(
  minor: number,
  currency: string,
  options: CurrencyOptions = {},
): string {
  return formatCurrency(fromMinorUnits(minor, currency), currency, options)
}
