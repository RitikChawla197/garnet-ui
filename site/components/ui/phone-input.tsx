"use client"

import * as React from "react"
import "./phone-input.css"
import { Select } from "./select"

export interface PhoneValue {
  /** +<dial><digits>, or "" while incomplete. */
  e164: string
  /** What is displayed, formatted for the country. */
  national: string
  country: string
  valid: boolean
}

export interface PhoneInputProps {
  value?: string
  defaultValue?: string
  onChange?: (value: PhoneValue) => void
  defaultCountry?: string
  /** Restrict the list to where you actually operate. */
  countries?: string[]
  disabled?: boolean
  name?: string
  id?: string
  "aria-label"?: string
  className?: string
}

interface Country {
  name: string
  dial: string
  /** '#' is a digit; everything else is punctuation the user never types. */
  mask: string
  /** Accepted national digit counts, trunk prefix excluded. */
  len: number[]
  /**
   * National trunk prefix. People type 07700 900123 but E.164 carries
   * 7700900123, so it is stripped once the remainder is a valid length.
   */
  trunk?: string
}

/**
 * Deliberately small. A full E.164 table is ~240 entries and belongs in
 * libphonenumber; this covers the common cases and the shape is obvious
 * enough to extend.
 */
const COUNTRIES: Record<string, Country> = {
  US: { name: "United States", dial: "1", mask: "(###) ###-####", len: [10] },
  CA: { name: "Canada", dial: "1", mask: "(###) ###-####", len: [10] },
  GB: { name: "United Kingdom", dial: "44", mask: "#### ######", len: [10], trunk: "0" },
  IN: { name: "India", dial: "91", mask: "##### #####", len: [10] },
  AU: { name: "Australia", dial: "61", mask: "### ### ###", len: [9], trunk: "0" },
  DE: { name: "Germany", dial: "49", mask: "#### #######", len: [10, 11], trunk: "0" },
  FR: { name: "France", dial: "33", mask: "# ## ## ## ##", len: [9], trunk: "0" },
  ES: { name: "Spain", dial: "34", mask: "### ## ## ##", len: [9] },
  IT: { name: "Italy", dial: "39", mask: "### ### ####", len: [9, 10] },
  NL: { name: "Netherlands", dial: "31", mask: "# ########", len: [9], trunk: "0" },
  JP: { name: "Japan", dial: "81", mask: "##-####-####", len: [10], trunk: "0" },
  SG: { name: "Singapore", dial: "65", mask: "#### ####", len: [8] },
  AE: { name: "United Arab Emirates", dial: "971", mask: "## ### ####", len: [9] },
  ZA: { name: "South Africa", dial: "27", mask: "## ### ####", len: [9], trunk: "0" },
  NG: { name: "Nigeria", dial: "234", mask: "### ### ####", len: [10] },
  BR: { name: "Brazil", dial: "55", mask: "(##) #####-####", len: [10, 11] },
}

function digits(s: string) {
  return s.replace(/\D/g, "")
}

/** Drop a leading trunk 0 only when what remains is a plausible number. */
function dropTrunk(d: string, rule: Country) {
  if (!rule.trunk || !d.startsWith(rule.trunk)) return d
  const rest = d.slice(rule.trunk.length)
  return rule.len.includes(rest.length) || rest.length > Math.max(...rule.len) ? rest : d
}

/** Lay digits into the mask, stopping when either runs out. */
function format(raw: string, mask: string) {
  const d = digits(raw)
  if (!d) return ""
  let out = ""
  let i = 0
  for (const ch of mask) {
    if (i >= d.length) break
    if (ch === "#") {
      out += d[i]
      i += 1
    } else {
      out += ch
    }
  }
  // Anything past the mask still shows, rather than silently vanishing.
  return i < d.length ? out + d.slice(i) : out
}

/** Longest dial code wins: +1 must not shadow +1… nothing, but +34 vs +3. */
function countryFromE164(input: string, pool: string[]) {
  const d = digits(input)
  let best: { code: string; rest: string } | null = null
  for (const code of pool) {
    const dial = COUNTRIES[code]?.dial
    if (!dial || !d.startsWith(dial)) continue
    if (!best || dial.length > COUNTRIES[best.code].dial.length) {
      best = { code, rest: d.slice(dial.length) }
    }
  }
  return best
}

export function PhoneInput({
  value,
  defaultValue,
  onChange,
  defaultCountry = "US",
  countries,
  disabled = false,
  name,
  id,
  "aria-label": ariaLabel,
  className,
}: PhoneInputProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const pool = countries ?? Object.keys(COUNTRIES)

  const seed = React.useMemo(() => {
    const src = value ?? defaultValue
    if (!src) return { country: defaultCountry, national: "" }
    const hit = countryFromE164(src, pool)
    return hit
      ? { country: hit.code, national: format(hit.rest, COUNTRIES[hit.code].mask) }
      : { country: defaultCountry, national: "" }
    // Seeding only — later changes to `value` are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [country, setCountry] = React.useState(seed.country)
  const [national, setNational] = React.useState(seed.national)

  const rule = COUNTRIES[country] ?? COUNTRIES.US

  const emit = React.useCallback(
    (c: string, nat: string) => {
      const r = COUNTRIES[c] ?? COUNTRIES.US
      const d = digits(nat)
      const valid = r.len.includes(d.length)
      onChange?.({
        e164: valid ? `+${r.dial}${d}` : "",
        national: nat,
        country: c,
        valid,
      })
    },
    [onChange],
  )

  function onInput(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value

    // Pasting a full international number should move the country with it,
    // rather than stuffing a dial code into the national field.
    if (raw.trim().startsWith("+")) {
      const hit = countryFromE164(raw, pool)
      if (hit) {
        const nat = format(hit.rest, COUNTRIES[hit.code].mask)
        setCountry(hit.code)
        setNational(nat)
        emit(hit.code, nat)
        return
      }
    }

    const max = Math.max(...rule.len)
    const nat = format(dropTrunk(digits(raw), rule).slice(0, max), rule.mask)
    setNational(nat)
    emit(country, nat)
  }

  function changeCountry(next: string) {
    setCountry(next)
    // Re-lay the same digits into the new mask; the number the person typed
    // is theirs, even if the punctuation around it changes.
    const r = COUNTRIES[next] ?? COUNTRIES.US
    const nat = format(dropTrunk(digits(national), r).slice(0, Math.max(...r.len)), r.mask)
    setNational(nat)
    emit(next, nat)
  }

  const options = React.useMemo(
    () =>
      pool
        .map((c) => ({
          value: c,
          label: `${c} +${COUNTRIES[c].dial}`,
          description: COUNTRIES[c].name,
        }))
        .sort((a, b) => a.description.localeCompare(b.description)),
    [pool],
  )

  const d = digits(national)
  const complete = rule.len.includes(d.length)
  const tooLong = d.length > Math.max(...rule.len)

  return (
    <div className={["rg-phone", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <div className="rg-phone__row">
        <div className="rg-phone__country">
          <Select
            options={options}
            value={country}
            onValueChange={changeCountry}
            disabled={disabled}
            aria-label="Country calling code"
            matchWidth={false}
          />
        </div>

        <input
          id={inputId}
          className="rg-phone__input"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={rule.mask.replace(/#/g, "0")}
          value={national}
          disabled={disabled}
          aria-label={ariaLabel ?? "Phone number"}
          aria-describedby={`${inputId}-hint`}
          aria-invalid={tooLong || undefined}
          onChange={onInput}
        />
      </div>

      {/* The dial code is part of the value but lives in the other control,
          so it is stated here rather than left to be inferred. */}
      <p className="rg-phone__hint" id={`${inputId}-hint`}>
        {complete ? (
          <span className="rg-phone__ok">+{rule.dial} {national}</span>
        ) : (
          <>Enter a {rule.len.join(" or ")}-digit number for {rule.name}.</>
        )}
      </p>

      {name ? <input type="hidden" name={name} value={complete ? `+${rule.dial}${d}` : ""} /> : null}
    </div>
  )
}

export default PhoneInput
