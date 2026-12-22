"use client"

import * as React from "react"
import "./masked-input.css"

export interface MaskedInputProps {
  /** # digit · A letter · * alphanumeric. Anything else is literal. */
  mask: string
  value?: string
  defaultValue?: string
  /** Gives both the displayed text and the raw characters typed. */
  onChange?: (value: { masked: string; raw: string; complete: boolean }) => void
  /** Character drawn for unfilled slots. Empty string shows nothing. */
  placeholderChar?: string
  label?: string
  disabled?: boolean
  name?: string
  id?: string
  "aria-label"?: string
  className?: string
}

const TOKENS: Record<string, RegExp> = {
  "#": /\d/,
  A: /[a-zA-Z]/,
  "*": /[a-zA-Z0-9]/,
}

const isToken = (c: string) => c in TOKENS

/** Lay raw characters into the mask, skipping literals. */
function apply(raw: string, mask: string) {
  let out = ""
  let i = 0
  for (const slot of mask) {
    if (i >= raw.length) break
    if (isToken(slot)) {
      // Drop anything that does not fit this slot rather than stalling.
      while (i < raw.length && !TOKENS[slot].test(raw[i])) i++
      if (i >= raw.length) break
      out += raw[i]
      i++
    } else {
      out += slot
    }
  }
  return out
}

/** Pull the typed characters back out, dropping the literals. */
function strip(masked: string, mask: string) {
  let out = ""
  for (let i = 0; i < masked.length && i < mask.length; i++) {
    if (isToken(mask[i])) out += masked[i]
  }
  return out
}

function rawBefore(masked: string, mask: string, caret: number) {
  let n = 0
  for (let i = 0; i < caret && i < mask.length; i++) {
    if (isToken(mask[i]) && masked[i] !== undefined) n++
  }
  return n
}

function offsetAfterRaw(masked: string, mask: string, wanted: number) {
  if (wanted === 0) return 0
  let n = 0
  for (let i = 0; i < masked.length; i++) {
    if (isToken(mask[i])) {
      n++
      if (n === wanted) return i + 1
    }
  }
  return masked.length
}

export function MaskedInput({
  mask,
  value,
  defaultValue = "",
  onChange,
  placeholderChar = "_",
  label,
  disabled = false,
  name,
  id,
  "aria-label": ariaLabel,
  className,
}: MaskedInputProps) {
  const autoId = React.useId()
  const fieldId = id ?? autoId

  const slots = React.useMemo(() => [...mask].filter(isToken).length, [mask])

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(() => apply(strip(defaultValue, mask), mask))
  const masked = controlled ? apply(strip(value, mask), mask) : internal

  const ref = React.useRef<HTMLInputElement>(null)
  const caretTarget = React.useRef<number | null>(null)

  React.useLayoutEffect(() => {
    if (caretTarget.current === null) return
    ref.current?.setSelectionRange(caretTarget.current, caretTarget.current)
    caretTarget.current = null
  })

  const raw = strip(masked, mask)
  const complete = raw.length === slots

  const emit = React.useCallback(
    (next: string) => {
      const r = strip(next, mask)
      if (!controlled) setInternal(next)
      onChange?.({ masked: next, raw: r, complete: r.length === slots })
    },
    [controlled, mask, onChange, slots],
  )

  function onInput(e: React.ChangeEvent<HTMLInputElement>) {
    const el = e.target
    const typed = el.value
    const caret = el.selectionStart ?? typed.length

    // Count raw characters to the left of the caret in what the browser
    // just produced, then put the caret back after that many once the mask
    // is reapplied — literals appearing or vanishing never move your place.
    const wanted = (() => {
      let n = 0
      for (let i = 0; i < caret && i < typed.length; i++) {
        if (isToken(mask[i]) || !mask[i] || typed[i] !== mask[i]) {
          if (/[a-zA-Z0-9]/.test(typed[i])) n++
        }
      }
      return n
    })()

    const next = apply(typed.replace(/[^a-zA-Z0-9]/g, ""), mask)
    caretTarget.current = offsetAfterRaw(next, mask, wanted)
    emit(next)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const el = e.currentTarget
    if (e.key !== "Backspace") return
    const caret = el.selectionStart ?? 0
    if (caret !== el.selectionEnd || caret === 0) return
    // Backspacing onto a literal should remove the character before it,
    // not sit there deleting a dash that reappears immediately.
    if (!isToken(mask[caret - 1])) {
      e.preventDefault()
      const before = rawBefore(masked, mask, caret)
      if (before === 0) return
      const r = raw.slice(0, before - 1) + raw.slice(before)
      const next = apply(r, mask)
      caretTarget.current = offsetAfterRaw(next, mask, before - 1)
      emit(next)
    }
  }

  const hint = placeholderChar
    ? [...mask].map((c) => (isToken(c) ? placeholderChar : c)).join("")
    : undefined

  return (
    <div className={["rg-mask", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      {label ? (
        <label className="rg-mask__label" htmlFor={fieldId}>
          {label}
        </label>
      ) : null}

      <div className="rg-mask__box">
        {hint ? (
          <span className="rg-mask__ghost" aria-hidden="true">
            <span className="rg-mask__done">{masked}</span>
            {hint.slice(masked.length)}
          </span>
        ) : null}

        <input
          ref={ref}
          id={fieldId}
          className="rg-mask__input"
          type="text"
          inputMode={[...mask].every((c) => !isToken(c) || c === "#") ? "numeric" : "text"}
          autoComplete="off"
          spellCheck={false}
          value={masked}
          disabled={disabled}
          aria-label={ariaLabel ?? label ?? "Masked value"}
          aria-describedby={`${fieldId}-hint`}
          onChange={onInput}
          onKeyDown={onKeyDown}
        />
      </div>

      <p className="rg-mask__hint" id={`${fieldId}-hint`} data-done={complete || undefined}>
        {complete ? "Complete" : `${raw.length} of ${slots}`}
      </p>

      {name ? <input type="hidden" name={name} value={raw} /> : null}
    </div>
  )
}

export default MaskedInput
