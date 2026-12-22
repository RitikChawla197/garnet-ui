"use client"

import * as React from "react"
import "./payment-card-input.css"
import { motion, useReducedMotion } from "motion/react"

/**
 * ─────────────────────────────────────────────────────────────────────────
 * A note on handling real card numbers
 *
 * This component formats and validates locally; it never transmits anything.
 * That is deliberate. The moment a raw PAN reaches your own server you are
 * inside PCI DSS scope, which is a compliance burden almost nobody wants.
 *
 * For live payments, use a processor's hosted fields (Stripe Elements,
 * Adyen, Braintree) so the number never touches your origin. Use this for
 * the surfaces where that is not a concern — design review, prototypes,
 * internal tools, or as the visual shell around a processor's iframe.
 * ─────────────────────────────────────────────────────────────────────────
 */

export type CardBrand =
  | "visa" | "mastercard" | "amex" | "discover" | "diners" | "jcb" | "unknown"

interface BrandSpec {
  brand: CardBrand
  label: string
  test: RegExp
  /** Digit counts per block, e.g. Amex is 4-6-5 rather than 4-4-4-4. */
  gaps: number[]
  length: number
  cvcLength: number
}

const BRANDS: BrandSpec[] = [
  { brand: "amex", label: "American Express", test: /^3[47]/, gaps: [4, 6, 5], length: 15, cvcLength: 4 },
  { brand: "diners", label: "Diners Club", test: /^3(?:0[0-5]|[68])/, gaps: [4, 6, 4], length: 14, cvcLength: 3 },
  { brand: "jcb", label: "JCB", test: /^35(?:2[89]|[3-8])/, gaps: [4, 4, 4, 4], length: 16, cvcLength: 3 },
  { brand: "visa", label: "Visa", test: /^4/, gaps: [4, 4, 4, 4], length: 16, cvcLength: 3 },
  { brand: "mastercard", label: "Mastercard", test: /^(?:5[1-5]|2(?:22[1-9]|2[3-9]|[3-6]|7[01]|720))/, gaps: [4, 4, 4, 4], length: 16, cvcLength: 3 },
  { brand: "discover", label: "Discover", test: /^6(?:011|5|4[4-9]|22)/, gaps: [4, 4, 4, 4], length: 16, cvcLength: 3 },
]

const FALLBACK: BrandSpec = {
  brand: "unknown", label: "Card", test: /.^/, gaps: [4, 4, 4, 4], length: 16, cvcLength: 3,
}

export function detectBrand(digits: string): BrandSpec {
  return BRANDS.find((b) => b.test.test(digits)) ?? FALLBACK
}

/** Luhn check. Catches transposed and mistyped digits, not invented cards. */
export function luhn(digits: string): boolean {
  if (digits.length < 12) return false
  let sum = 0
  let double = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48
    if (d < 0 || d > 9) return false
    if (double) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    double = !double
  }
  return sum % 10 === 0
}

function groupDigits(digits: string, gaps: number[]) {
  const out: string[] = []
  let i = 0
  for (const g of gaps) {
    if (i >= digits.length) break
    out.push(digits.slice(i, i + g))
    i += g
  }
  if (i < digits.length) out.push(digits.slice(i))
  return out.join(" ")
}

export interface PaymentCardValue {
  number: string
  expiry: string
  cvc: string
  name: string
  brand: CardBrand
  valid: boolean
}

export interface PaymentCardInputProps {
  onChange?: (value: PaymentCardValue) => void
  /** Hide the name field for processors that do not collect it. */
  showName?: boolean
  /** Show the card illustration above the fields. */
  showCard?: boolean
  disabled?: boolean
  className?: string
}

const BRAND_MARK: Record<CardBrand, React.ReactNode> = {
  visa: <span className="rg-pay__wordmark rg-pay__wordmark--visa">VISA</span>,
  mastercard: (
    <span className="rg-pay__mc" aria-hidden="true">
      <i /><i />
    </span>
  ),
  amex: <span className="rg-pay__wordmark rg-pay__wordmark--amex">AMEX</span>,
  discover: <span className="rg-pay__wordmark">DISCOVER</span>,
  diners: <span className="rg-pay__wordmark">DINERS</span>,
  jcb: <span className="rg-pay__wordmark">JCB</span>,
  unknown: (
    <span className="rg-pay__chip-mark" aria-hidden="true">
      <svg viewBox="0 0 24 18" width="26" height="19" fill="none" stroke="currentColor" strokeWidth="1.3">
        <rect x="0.7" y="0.7" width="22.6" height="16.6" rx="2.6" />
        <path d="M0.7 5.6h22.6" />
      </svg>
    </span>
  ),
}

export function PaymentCardInput({
  onChange, showName = true, showCard = true, disabled, className,
}: PaymentCardInputProps) {
  const reduce = useReducedMotion()
  const ids = React.useId()

  const [digits, setDigits] = React.useState("")
  const [expiry, setExpiry] = React.useState("")
  const [cvc, setCvc] = React.useState("")
  const [name, setName] = React.useState("")
  const [flipped, setFlipped] = React.useState(false)
  const [touched, setTouched] = React.useState<Record<string, boolean>>({})

  const spec = detectBrand(digits)
  const complete = digits.length === spec.length
  const numberValid = complete && luhn(digits)

  const expiryValid = React.useMemo(() => {
    const m = expiry.slice(0, 2)
    const y = expiry.slice(2, 4)
    if (m.length < 2 || y.length < 2) return false
    const month = Number(m)
    if (month < 1 || month > 12) return false
    // two-digit years are this century; a card expiring in 1998 is a typo
    const now = new Date()
    const expYear = 2000 + Number(y)
    const curYear = now.getFullYear()
    const curMonth = now.getMonth() + 1
    if (expYear < curYear || expYear > curYear + 20) return false
    if (expYear === curYear && month < curMonth) return false
    return true
  }, [expiry])

  const cvcValid = cvc.length === spec.cvcLength
  const valid = numberValid && expiryValid && cvcValid && (!showName || name.trim().length > 1)

  React.useEffect(() => {
    onChange?.({ number: digits, expiry, cvc, name, brand: spec.brand, valid })
  }, [digits, expiry, cvc, name, spec.brand, valid, onChange])

  const blur = (k: string) => setTouched((t) => ({ ...t, [k]: true }))
  const errOn = (k: string, ok: boolean, filled: boolean) => touched[k] && filled && !ok

  const numberErr = errOn("number", numberValid, digits.length > 0)
  const expiryErr = errOn("expiry", expiryValid, expiry.length > 0)
  const cvcErr = errOn("cvc", cvcValid, cvc.length > 0)

  const masked = groupDigits(digits.padEnd(spec.length, "•"), spec.gaps)

  return (
    <div className={`rg-pay${disabled ? " rg-pay--disabled" : ""}${className ? ` ${className}` : ""}`}>
      {showCard ? (
        <div className="rg-pay__stage" aria-hidden="true">
          <motion.div
            className="rg-pay__card"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
          >
            <div className="rg-pay__face rg-pay__face--front">
              <div className="rg-pay__row">
                <span className="rg-pay__chip" />
                <motion.span
                  key={spec.brand}
                  className="rg-pay__brand"
                  initial={reduce ? false : { opacity: 0, y: -5, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={reduce ? { duration: 0 } : { duration: 0.22 }}
                >
                  {BRAND_MARK[spec.brand]}
                </motion.span>
              </div>
              <div className="rg-pay__pan">{masked}</div>
              <div className="rg-pay__row rg-pay__row--foot">
                <span className="rg-pay__holder">{name || "CARDHOLDER NAME"}</span>
                <span className="rg-pay__exp">
                  {expiry.length ? `${expiry.slice(0, 2)}${expiry.length > 2 ? "/" : ""}${expiry.slice(2, 4)}` : "MM/YY"}
                </span>
              </div>
            </div>
            <div className="rg-pay__face rg-pay__face--back">
              <div className="rg-pay__stripe" />
              <div className="rg-pay__sig">
                <span className="rg-pay__sig-line" />
                <span className="rg-pay__cvc-box">{cvc || "•••"}</span>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}

      <div className="rg-pay__fields">
        <div className="rg-pay__field">
          <label htmlFor={`${ids}-num`} className="rg-pay__label">
            Card number
          </label>
          <div className="rg-pay__wrap" data-err={numberErr ? "true" : undefined}>
            <input
              id={`${ids}-num`}
              className="rg-pay__input rg-pay__input--num"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="1234 1234 1234 1234"
              disabled={disabled}
              value={groupDigits(digits, spec.gaps)}
              onBlur={() => blur("number")}
              onChange={(e) => {
                const d = e.currentTarget.value.replace(/\D/g, "").slice(0, spec.length)
                setDigits(d)
              }}
              aria-invalid={numberErr || undefined}
              aria-describedby={numberErr ? `${ids}-num-err` : undefined}
            />
            <span className="rg-pay__inline-brand" aria-hidden="true">
              {BRAND_MARK[spec.brand]}
            </span>
          </div>
          {numberErr ? (
            <span id={`${ids}-num-err`} className="rg-pay__err" role="alert">
              That card number doesn&apos;t look right — check for a transposed digit.
            </span>
          ) : null}
        </div>

        <div className="rg-pay__pair">
          <div className="rg-pay__field">
            <label htmlFor={`${ids}-exp`} className="rg-pay__label">
              Expiry
            </label>
            <div className="rg-pay__wrap" data-err={expiryErr ? "true" : undefined}>
              <input
                id={`${ids}-exp`}
                className="rg-pay__input"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM / YY"
                disabled={disabled}
                value={expiry.length > 2 ? `${expiry.slice(0, 2)} / ${expiry.slice(2)}` : expiry}
                onBlur={() => blur("expiry")}
                onChange={(e) => {
                  let d = e.currentTarget.value.replace(/\D/g, "").slice(0, 4)
                  // a leading 2–9 can only be a month if padded: 3 -> 03
                  if (d.length === 1 && Number(d) > 1) d = `0${d}`
                  setExpiry(d)
                }}
                aria-invalid={expiryErr || undefined}
                aria-describedby={expiryErr ? `${ids}-exp-err` : undefined}
              />
            </div>
            {expiryErr ? (
              <span id={`${ids}-exp-err`} className="rg-pay__err" role="alert">
                Enter a future month.
              </span>
            ) : null}
          </div>

          <div className="rg-pay__field">
            <label htmlFor={`${ids}-cvc`} className="rg-pay__label">
              {spec.brand === "amex" ? "CID" : "CVC"}
            </label>
            <div className="rg-pay__wrap" data-err={cvcErr ? "true" : undefined}>
              <input
                id={`${ids}-cvc`}
                className="rg-pay__input"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder={spec.cvcLength === 4 ? "1234" : "123"}
                disabled={disabled}
                value={cvc}
                onFocus={() => setFlipped(true)}
                onBlur={() => { setFlipped(false); blur("cvc") }}
                onChange={(e) =>
                  setCvc(e.currentTarget.value.replace(/\D/g, "").slice(0, spec.cvcLength))
                }
                aria-invalid={cvcErr || undefined}
                aria-describedby={cvcErr ? `${ids}-cvc-err` : undefined}
              />
            </div>
            {cvcErr ? (
              <span id={`${ids}-cvc-err`} className="rg-pay__err" role="alert">
                {spec.cvcLength} digits.
              </span>
            ) : null}
          </div>
        </div>

        {showName ? (
          <div className="rg-pay__field">
            <label htmlFor={`${ids}-name`} className="rg-pay__label">
              Name on card
            </label>
            <div className="rg-pay__wrap">
              <input
                id={`${ids}-name`}
                className="rg-pay__input"
                autoComplete="cc-name"
                placeholder="As printed on the card"
                disabled={disabled}
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
