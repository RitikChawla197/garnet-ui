"use client"

import * as React from "react"
import "./address-form.css"
import { InputField } from "./input-field"
import { Select } from "./select"

export interface AddressValue {
  name: string
  line1: string
  line2: string
  city: string
  region: string
  postal: string
  country: string
}

export interface AddressFormProps {
  value?: AddressValue
  defaultValue?: Partial<AddressValue>
  onChange?: (value: AddressValue) => void
  /** Restrict the country list. Defaults to everything described below. */
  countries?: string[]
  /** Billing forms want their own autocomplete scope. */
  section?: "shipping" | "billing"
  showLine2?: boolean
  className?: string
}

/** code:Name pairs, kept as strings so the table stays readable. */
const REGIONS: Record<string, string> = {
  US: "AL:Alabama,AK:Alaska,AZ:Arizona,AR:Arkansas,CA:California,CO:Colorado,CT:Connecticut,DE:Delaware,DC:District of Columbia,FL:Florida,GA:Georgia,HI:Hawaii,ID:Idaho,IL:Illinois,IN:Indiana,IA:Iowa,KS:Kansas,KY:Kentucky,LA:Louisiana,ME:Maine,MD:Maryland,MA:Massachusetts,MI:Michigan,MN:Minnesota,MS:Mississippi,MO:Missouri,MT:Montana,NE:Nebraska,NV:Nevada,NH:New Hampshire,NJ:New Jersey,NM:New Mexico,NY:New York,NC:North Carolina,ND:North Dakota,OH:Ohio,OK:Oklahoma,OR:Oregon,PA:Pennsylvania,RI:Rhode Island,SC:South Carolina,SD:South Dakota,TN:Tennessee,TX:Texas,UT:Utah,VT:Vermont,VA:Virginia,WA:Washington,WV:West Virginia,WI:Wisconsin,WY:Wyoming",
  CA: "AB:Alberta,BC:British Columbia,MB:Manitoba,NB:New Brunswick,NL:Newfoundland and Labrador,NS:Nova Scotia,NT:Northwest Territories,NU:Nunavut,ON:Ontario,PE:Prince Edward Island,QC:Quebec,SK:Saskatchewan,YT:Yukon",
  IN: "AP:Andhra Pradesh,AR:Arunachal Pradesh,AS:Assam,BR:Bihar,CT:Chhattisgarh,GA:Goa,GJ:Gujarat,HR:Haryana,HP:Himachal Pradesh,JH:Jharkhand,KA:Karnataka,KL:Kerala,MP:Madhya Pradesh,MH:Maharashtra,MN:Manipur,ML:Meghalaya,MZ:Mizoram,NL:Nagaland,OR:Odisha,PB:Punjab,RJ:Rajasthan,SK:Sikkim,TN:Tamil Nadu,TG:Telangana,TR:Tripura,UP:Uttar Pradesh,UT:Uttarakhand,WB:West Bengal,AN:Andaman and Nicobar Islands,CH:Chandigarh,DH:Dadra and Nagar Haveli and Daman and Diu,DL:Delhi,JK:Jammu and Kashmir,LA:Ladakh,LD:Lakshadweep,PY:Puducherry",
  AU: "ACT:Australian Capital Territory,NSW:New South Wales,NT:Northern Territory,QLD:Queensland,SA:South Australia,TAS:Tasmania,VIC:Victoria,WA:Western Australia",
}

interface Rule {
  label: string
  /** Postal code naming is not cosmetic — "ZIP" in the UK reads as a mistake. */
  postalLabel: string
  postalMode?: "numeric" | "text"
  postalTest?: RegExp
  postalHint?: string
  regionLabel?: string
}

const RULES: Record<string, Rule> = {
  US: { label: "United States", postalLabel: "ZIP code", postalMode: "numeric", postalTest: /^\d{5}(-\d{4})?$/, postalHint: "5 digits, or ZIP+4", regionLabel: "State" },
  CA: { label: "Canada", postalLabel: "Postal code", postalTest: /^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/, postalHint: "For example K1A 0B1", regionLabel: "Province" },
  GB: { label: "United Kingdom", postalLabel: "Postcode", postalTest: /^[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}$/, postalHint: "For example SW1A 1AA", regionLabel: "County" },
  IN: { label: "India", postalLabel: "PIN code", postalMode: "numeric", postalTest: /^\d{6}$/, postalHint: "6 digits", regionLabel: "State" },
  AU: { label: "Australia", postalLabel: "Postcode", postalMode: "numeric", postalTest: /^\d{4}$/, postalHint: "4 digits", regionLabel: "State" },
  DE: { label: "Germany", postalLabel: "Postleitzahl", postalMode: "numeric", postalTest: /^\d{5}$/, postalHint: "5 digits" },
  FR: { label: "France", postalLabel: "Code postal", postalMode: "numeric", postalTest: /^\d{5}$/, postalHint: "5 digits" },
  JP: { label: "Japan", postalLabel: "Postal code", postalMode: "numeric", postalTest: /^\d{3}-?\d{4}$/, postalHint: "For example 100-0001" },
}

const EMPTY: AddressValue = { name: "", line1: "", line2: "", city: "", region: "", postal: "", country: "US" }

function parseRegions(code: string) {
  const raw = REGIONS[code]
  if (!raw) return null
  return raw.split(",").map((pair) => {
    const at = pair.indexOf(":")
    return { value: pair.slice(0, at), label: pair.slice(at + 1) }
  })
}

export function AddressForm({
  value,
  defaultValue,
  onChange,
  countries,
  section = "shipping",
  showLine2 = true,
  className,
}: AddressFormProps) {
  const controlled = value !== undefined
  const [internal, setInternal] = React.useState<AddressValue>({ ...EMPTY, ...defaultValue })
  const current = controlled ? value : internal

  const [touchedPostal, setTouchedPostal] = React.useState(false)

  const set = React.useCallback(
    (patch: Partial<AddressValue>) => {
      const next = { ...current, ...patch }
      if (!controlled) setInternal(next)
      onChange?.(next)
    },
    [current, controlled, onChange],
  )

  const codes = countries ?? Object.keys(RULES)
  const rule = RULES[current.country] ?? RULES.US
  const regions = React.useMemo(() => parseRegions(current.country), [current.country])

  const countryOptions = React.useMemo(
    () =>
      codes
        .map((c) => ({ value: c, label: RULES[c]?.label ?? c }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [codes],
  )

  // Autofill is scoped so a billing block can sit on the same page as a
  // shipping one without the browser filling both from the same record.
  const ac = (token: string) => `${section} ${token}`

  const postalBad =
    touchedPostal && current.postal.trim() !== "" && rule.postalTest
      ? !rule.postalTest.test(current.postal.trim())
      : false

  return (
    <div className={["rg-addr", className].filter(Boolean).join(" ")}>
      <div className="rg-addr__field">
        <Select
          options={countryOptions}
          value={current.country}
          onValueChange={(country) =>
            // A region from the old country is meaningless under the new
            // one, so it goes rather than silently submitting as garbage.
            set({ country, region: "" })
          }
          aria-label="Country"
          matchWidth
        />
      </div>

      <InputField
        label="Full name"
        value={current.name}
        onValueChange={(name) => set({ name })}
        placeholder="Jordan Mensah"
        name="name"
        autoComplete={ac("name")}
        clearable={false}
      />

      <InputField
        label="Address"
        value={current.line1}
        onValueChange={(line1) => set({ line1 })}
        placeholder="Street and number"
        name="address-line1"
        autoComplete={ac("address-line1")}
        clearable={false}
      />

      {showLine2 ? (
        <InputField
          label="Apartment, suite, etc."
          value={current.line2}
          onValueChange={(line2) => set({ line2 })}
          placeholder="Optional"
          name="address-line2"
          autoComplete={ac("address-line2")}
          clearable={false}
        />
      ) : null}

      <div className="rg-addr__row">
        <InputField
          label="City"
          value={current.city}
          onValueChange={(city) => set({ city })}
          placeholder="City"
          name="address-level2"
          autoComplete={ac("address-level2")}
          clearable={false}
        />

        {/* React's onBlur is focusout, which bubbles — so the wrapper sees
            the inner input lose focus. Validating on blur rather than per
            keystroke, since nobody has a valid postcode after one character. */}
        <div className="rg-addr__postal" onBlur={() => setTouchedPostal(true)}>
          <InputField
            label={rule.postalLabel}
            value={current.postal}
            onValueChange={(postal) => set({ postal })}
            placeholder={rule.postalLabel}
            name="postal-code"
            autoComplete={ac("postal-code")}
            inputMode={rule.postalMode}
            state={postalBad ? "error" : "default"}
            // Phrased around the label rather than lowercasing it: "PIN"
            // and "ZIP" are acronyms and read as typos in lower case.
            errorText={postalBad ? `Check the ${rule.postalLabel}${rule.postalHint ? ` — ${rule.postalHint.charAt(0).toLowerCase()}${rule.postalHint.slice(1)}` : ""}.` : undefined}
            clearable={false}
          />
        </div>
      </div>

      {rule.regionLabel ? (
        <div className="rg-addr__field">
          <span className="rg-addr__label">{rule.regionLabel}</span>
          {regions ? (
            <Select
              options={regions}
              value={current.region}
              onValueChange={(region) => set({ region })}
              placeholder={`Select ${rule.regionLabel.toLowerCase()}`}
              aria-label={rule.regionLabel}
              matchWidth
            />
          ) : (
            <InputField
              label={rule.regionLabel}
              value={current.region}
              onValueChange={(region) => set({ region })}
              placeholder={rule.regionLabel}
              name="address-level1"
              autoComplete={ac("address-level1")}
              clearable={false}
            />
          )}
        </div>
      ) : null}
    </div>
  )
}

export default AddressForm
