/**
 * Plural forms.
 *
 * `n === 1 ? "item" : "items"` is the line almost every app ships, and it
 * is wrong in most languages. Polish has three forms, Arabic six, Russian
 * three; "2 plików" and "5 plików" differ from "1 plik". Intl.PluralRules
 * is the lookup that knows which category a number falls into, and it
 * ships with the platform.
 */

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }

export interface PluralOptions {
  locale?: string | string[]
  /** Substituted for # in the chosen form. Defaults to the number itself. */
  count?: string
  type?: "cardinal" | "ordinal"
}

const cache = new Map<string, Intl.PluralRules>()
function rules(locale: string | string[] | undefined, type: "cardinal" | "ordinal") {
  const key = `${Array.isArray(locale) ? locale.join(",") : locale ?? ""}|${type}`
  let r = cache.get(key)
  if (!r) {
    r = new Intl.PluralRules(locale, { type })
    cache.set(key, r)
  }
  return r
}

/**
 * Picks the right form for `n` and substitutes # with the number.
 *
 *   plural(1, { one: "# file", other: "# files" })  ->  "1 file"
 *   plural(5, { one: "# file", other: "# files" })  ->  "5 files"
 */
export function plural(n: number, forms: PluralForms, options: PluralOptions = {}): string {
  const { locale, count, type = "cardinal" } = options
  const category = rules(locale, type).select(n) as Intl.LDMLPluralRule
  /* Falling back to `other` matters: a locale may select a category the
     caller did not supply, and an undefined here would render as the word
     "undefined" in the interface. */
  const form = forms[category] ?? forms.other
  return form.replace(/#/g, count ?? String(n))
}

/**
 * The common English case, without writing both forms out.
 *
 *   pluralize(3, "file")        -> "3 files"
 *   pluralize(1, "entry", "entries") -> "1 entry"
 */
export function pluralize(n: number, singular: string, pluralForm?: string, options: PluralOptions = {}): string {
  const many = pluralForm ?? `${singular}s`
  return plural(n, { one: `# ${singular}`, other: `# ${many}` }, options)
}

export interface OrdinalOptions {
  locale?: string | string[]
  /**
   * Suffix per plural category. Defaults to English.
   *
   * Intl knows which ordinal CATEGORY a number falls into in any
   * language, but it does not supply the suffix text, and there is no
   * single rule: French writes 1er then 2e, Spanish 1.\u00ba, Italian 1\u00ba.
   * So the categories come from the platform and the words come from
   * you - rather than this quietly printing English endings onto a
   * French number and producing "2th", which is not a word anywhere.
   */
  suffixes?: Partial<Record<Intl.LDMLPluralRule, string>>
}

const EN_ORDINAL: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: "st",
  two: "nd",
  few: "rd",
  other: "th",
}

/**
 * "1st", "2nd", "3rd", "4th" - and 11th, 12th, 13th, which is where the
 * naive `n % 10` version gets it wrong.
 *
 * English by default. For another language pass both the locale and its
 * suffixes; see OrdinalOptions for why the words cannot be inferred.
 */
export function ordinal(
  n: number,
  localeOrOptions?: string | string[] | OrdinalOptions,
): string {
  /* The old signature took a bare locale. Still accepted, so existing
     call sites keep working. */
  const options: OrdinalOptions =
    typeof localeOrOptions === "string" || Array.isArray(localeOrOptions)
      ? { locale: localeOrOptions }
      : localeOrOptions ?? {}
  const { locale, suffixes = EN_ORDINAL } = options
  const category = rules(locale, "ordinal").select(n) as Intl.LDMLPluralRule
  return `${n}${suffixes[category] ?? suffixes.other ?? ""}`
}
