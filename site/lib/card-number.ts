/**
 * Payment card number helpers. Formatting and a checksum only - nothing
 * here stores, transmits or validates a real card, and a passing checksum
 * means the digits are internally consistent, not that the card exists.
 */

export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "diners" | "jcb" | "unionpay" | "unknown"

interface BrandRule {
  brand: CardBrand
  test: RegExp
  /** Where the spaces go. Amex is 4-6-5, not 4-4-4-4. */
  groups: number[]
  /** Valid total lengths. */
  lengths: number[]
  cvcLength: number
}

const RULES: BrandRule[] = [
  { brand: "amex", test: /^3[47]/, groups: [4, 6, 5], lengths: [15], cvcLength: 4 },
  { brand: "diners", test: /^3(?:0[0-5]|[68])/, groups: [4, 6, 4], lengths: [14, 16, 19], cvcLength: 3 },
  { brand: "visa", test: /^4/, groups: [4, 4, 4, 4], lengths: [13, 16, 19], cvcLength: 3 },
  { brand: "mastercard", test: /^(5[1-5]|2[2-7])/, groups: [4, 4, 4, 4], lengths: [16], cvcLength: 3 },
  { brand: "discover", test: /^(6011|64[4-9]|65)/, groups: [4, 4, 4, 4], lengths: [16, 19], cvcLength: 3 },
  { brand: "jcb", test: /^35(2[89]|[3-8])/, groups: [4, 4, 4, 4], lengths: [16, 17, 18, 19], cvcLength: 3 },
  { brand: "unionpay", test: /^62/, groups: [4, 4, 4, 4], lengths: [16, 17, 18, 19], cvcLength: 3 },
]

const FALLBACK: BrandRule = { brand: "unknown", test: /.*/, groups: [4, 4, 4, 4], lengths: [12, 13, 14, 15, 16, 17, 18, 19], cvcLength: 3 }

export function digitsOf(input: string): string {
  return input.replace(/\D+/g, "")
}

/**
 * Brand is detected from the prefix as the person types, so the field can
 * regroup and resize before the number is complete. Order matters: Diners
 * and Amex both start with 3 and the more specific rule has to win.
 */
export function detectBrand(input: string): CardBrand {
  const d = digitsOf(input)
  if (!d) return "unknown"
  return (RULES.find((r) => r.test.test(d)) ?? FALLBACK).brand
}

export function brandRule(input: string): BrandRule {
  const d = digitsOf(input)
  return RULES.find((r) => r.test.test(d)) ?? FALLBACK
}

/** "4111111111111111" becomes "4111 1111 1111 1111"; Amex becomes 4-6-5. */
export function formatCardNumber(input: string): string {
  const rule = brandRule(input)
  const d = digitsOf(input).slice(0, Math.max(...rule.lengths))
  const out: string[] = []
  let at = 0
  for (const size of rule.groups) {
    if (at >= d.length) break
    out.push(d.slice(at, at + size))
    at += size
  }
  if (at < d.length) out.push(d.slice(at))
  return out.join(" ")
}

/** The Luhn checksum. Internal consistency only - not a real-card check. */
export function luhn(input: string): boolean {
  const d = digitsOf(input)
  if (d.length < 12) return false
  let sum = 0
  let double = false
  for (let i = d.length - 1; i >= 0; i--) {
    let n = d.charCodeAt(i) - 48
    if (double) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    double = !double
  }
  return sum % 10 === 0
}

/** Length correct for the detected brand, and the checksum passes. */
export function isPlausibleCard(input: string): boolean {
  const rule = brandRule(input)
  const d = digitsOf(input)
  return rule.lengths.includes(d.length) && luhn(d)
}
