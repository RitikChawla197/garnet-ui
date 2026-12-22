"use client"

import * as React from "react"
import "./currency-input.css"

export interface CurrencyInputProps {
  value?: number | null
  defaultValue?: number | null
  onChange?: (value: number | null) => void
  currency?: string
  locale?: string
  min?: number
  max?: number
  allowNegative?: boolean
  /** Decimal places. Defaults to what the currency itself uses. */
  precision?: number
  disabled?: boolean
  name?: string
  id?: string
  "aria-label"?: string
  className?: string
}

interface Shape {
  group: string
  decimal: string
  symbol: string
  /** Where the symbol sits for this locale and currency. */
  prefix: boolean
  digits: number
}

/** Ask Intl what this locale actually does instead of assuming "$1,234.56". */
function shapeOf(locale: string, currency: string, precision?: number): Shape {
  const nf = new Intl.NumberFormat(locale, { style: "currency", currency })
  const parts = nf.formatToParts(-1234.5)
  const group = parts.find((p) => p.type === "group")?.value ?? ","
  const decimal = parts.find((p) => p.type === "decimal")?.value ?? "."
  const symbol = parts.find((p) => p.type === "currency")?.value ?? currency
  const firstDigit = parts.findIndex((p) => p.type === "integer")
  const symbolAt = parts.findIndex((p) => p.type === "currency")
  const digits = precision ?? nf.resolvedOptions().maximumFractionDigits ?? 2
  return { group, decimal, symbol, prefix: symbolAt < firstDigit, digits }
}

/** Count digits to the left of the caret — the position that must survive. */
function digitsBefore(text: string, caret: number) {
  let n = 0
  for (let i = 0; i < caret && i < text.length; i++) if (/\d/.test(text[i])) n++
  return n
}

/** Find the offset that has that many digits to its left. */
function offsetAfterDigits(text: string, wanted: number) {
  if (wanted === 0) {
    const first = text.search(/\d/)
    return first === -1 ? text.length : first
  }
  let n = 0
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i])) {
      n++
      if (n === wanted) return i + 1
    }
  }
  return text.length
}

export function CurrencyInput({
  value,
  defaultValue = null,
  onChange,
  currency = "USD",
  locale = "en-US",
  min,
  max,
  allowNegative = false,
  precision,
  disabled = false,
  name,
  id,
  "aria-label": ariaLabel,
  className,
}: CurrencyInputProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const shape = React.useMemo(() => shapeOf(locale, currency, precision), [locale, currency, precision])

  const groupFmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { useGrouping: true, maximumFractionDigits: 0 }),
    [locale],
  )

  /** Build the display string from a raw "-123.45"-style entry. */
  const render = React.useCallback(
    (sign: boolean, intPart: string, decPart: string | null) => {
      const int = intPart === "" ? "" : groupFmt.format(Number(intPart))
      const body = decPart === null ? int : `${int || "0"}${shape.decimal}${decPart}`
      if (body === "") return ""
      const signed = `${sign ? "-" : ""}${body}`
      return shape.prefix ? `${shape.symbol}${signed}` : `${signed}\u00a0${shape.symbol}`
    },
    [groupFmt, shape],
  )

  const toDisplay = React.useCallback(
    (n: number | null) => {
      if (n === null || Number.isNaN(n)) return ""
      const fixed = Math.abs(n).toFixed(shape.digits)
      const [i, d] = fixed.split(".")
      return render(n < 0, i, shape.digits > 0 ? d : null)
    },
    [render, shape.digits],
  )

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<number | null>(defaultValue)
  const current = controlled ? value : internal
  const [text, setText] = React.useState(() => toDisplay(controlled ? (value ?? null) : defaultValue))
  const [focused, setFocused] = React.useState(false)

  const ref = React.useRef<HTMLInputElement>(null)
  const caretTarget = React.useRef<number | null>(null)

  // A controlled value changing from outside should redraw, but not while
  // the field is being typed into — that would fight the caret.
  React.useEffect(() => {
    if (!controlled || focused) return
    setText(toDisplay(value ?? null))
  }, [controlled, focused, value, toDisplay])

  // Caret restoration has to happen after React paints the new value.
  React.useLayoutEffect(() => {
    if (caretTarget.current === null) return
    const el = ref.current
    if (el) el.setSelectionRange(caretTarget.current, caretTarget.current)
    caretTarget.current = null
  })

  const commit = React.useCallback(
    (n: number | null) => {
      if (!controlled) setInternal(n)
      onChange?.(n)
    },
    [controlled, onChange],
  )

  function onInput(e: React.ChangeEvent<HTMLInputElement>) {
    const el = e.target
    const raw = el.value
    const caret = el.selectionStart ?? raw.length

    const negative = allowNegative && (raw.includes("-") || raw.includes("\u2212"))

    // Everything that is not a digit or the locale's decimal mark is
    // decoration we are about to regenerate anyway.
    const esc = shape.decimal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const cleaned = raw.replace(new RegExp(`[^\\d${esc}]`, "g"), "")
    const bits = cleaned.split(shape.decimal)
    const intPart = (bits[0] ?? "").replace(/^0+(?=\d)/, "")
    const hasDec = shape.digits > 0 && bits.length > 1
    const decPart = hasDec ? (bits[1] ?? "").slice(0, shape.digits) : null

    if (intPart === "" && !hasDec) {
      setText("")
      commit(null)
      return
    }

    const next = render(negative, intPart, decPart)
    const wanted = digitsBefore(raw, caret)
    caretTarget.current = offsetAfterDigits(next, wanted)
    setText(next)

    const num = Number(`${negative ? "-" : ""}${intPart || "0"}.${decPart ?? "0"}`)
    commit(Number.isNaN(num) ? null : num)
  }

  function onBlur() {
    setFocused(false)
    if (current === null) {
      setText("")
      return
    }
    // Clamp only once editing has stopped; clamping mid-type makes it
    // impossible to pass through a bound on the way somewhere else.
    let n = current
    if (min !== undefined && n < min) n = min
    if (max !== undefined && n > max) n = max
    if (n !== current) commit(n)
    setText(toDisplay(n))
  }

  const outOfRange =
    current !== null &&
    ((min !== undefined && current < min) || (max !== undefined && current > max))

  return (
    <div className={["rg-cur", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <input
        ref={ref}
        id={inputId}
        className="rg-cur__input"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={toDisplay(0)}
        value={text}
        disabled={disabled}
        aria-label={ariaLabel ?? `Amount in ${currency}`}
        aria-invalid={outOfRange || undefined}
        onFocus={() => setFocused(true)}
        onChange={onInput}
        onBlur={onBlur}
      />
      {outOfRange ? (
        <p className="rg-cur__note" role="status">
          {min !== undefined && current! < min
            ? `Minimum is ${toDisplay(min)}.`
            : `Maximum is ${toDisplay(max!)}.`}
        </p>
      ) : null}
      {name ? <input type="hidden" name={name} value={current ?? ""} /> : null}
    </div>
  )
}

export default CurrencyInput
