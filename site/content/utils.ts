/**
 * Utilities. A shelf of their own because these are not components - they
 * are the pure functions the components were hiding. Wanting Garnet's
 * duration parser should not mean installing a Duration Input.
 *
 * Being pure also makes them the only things here that can be properly
 * tested, so each one ships its worked examples as documentation.
 */

import { GITHUB } from "@/content/catalogue"

export interface UtilExample {
  call: string
  result: string
}

export interface UtilEntry {
  /** Functions and hooks share a shelf; only the grouping differs. */
  kind?: "function" | "hook"
  slug: string
  registryName: string
  title: string
  tagline: string
  why: string
  exports: { name: string; signature: string; note: string }[]
  examples: UtilExample[]
  /** Hooks get a usage snippet instead of a call/result table. */
  usage?: string
  /** Ships a test file alongside the source. */
  tested?: boolean
  fixes: string[]
}

export const UTILS: UtilEntry[] = [
  {
    slug: "duration",
    tested: true,
    registryName: "duration",
    title: "Duration",
    tagline: "Parse what people type, print what they expect",
    why: "Every scheduling field needs this and every one implements it slightly differently. Everything is in minutes, and seconds are deliberately unsupported — a field that accepts “90” has to decide whether that is ninety minutes or ninety seconds, and every product that tried to support both guessed wrong for somebody.",
    exports: [
      { name: "parseDuration", signature: "(input: string, opts?) => number | null", note: "Minutes, or null when the input means nothing." },
      { name: "formatDuration", signature: "(minutes: number, opts?) => string", note: "The inverse, without trailing zero units." },
    ],
    examples: [
      { call: 'parseDuration("1h 30m")', result: "90" },
      { call: 'parseDuration("1:30")', result: "90" },
      { call: 'parseDuration("1.5h")', result: "90" },
      { call: 'parseDuration("2 days")', result: "2880" },
      { call: 'parseDuration("1h banana 30m")', result: "null" },
      { call: 'parseDuration("97", { step: 15 })', result: "90" },
      { call: "formatDuration(60)", result: '"1h"' },
      { call: "formatDuration(90)", result: '"1h 30m"' },
    ],
    fixes: [
      "Returns null on failure, never 0. Zero is a valid duration and a caller cannot tell it apart from an error otherwise.",
      "Rejects partially understood input. “1h banana 30m” fails rather than quietly returning the parts it liked.",
      "Unit alternatives are ordered longest-first, or a leading “d” matches the d of “days” and leaves “ays” behind as junk. This was a real bug the tests caught.",
      "formatDuration(60) gives “1h”, not “1h 0m”. Zero only appears when it is the whole value.",
    ],
  },
  {
    slug: "pagination",
    tested: true,
    registryName: "page-slots",
    title: "Pagination",
    tagline: "The same number of slots on every page",
    why: "Deciding which page numbers to show is a few lines of arithmetic that almost everyone gets subtly wrong in the same way: the row changes length as you move through it, so the buttons shift under the cursor between clicks.",
    exports: [
      { name: "pageSlots", signature: "(current, total, opts?) => (number | \"gap\")[]", note: "Page numbers and where the ellipses go." },
    ],
    examples: [
      { call: "pageSlots(1, 50)", result: '[1,2,3,4,5,"gap",50]' },
      { call: "pageSlots(25, 50)", result: '[1,"gap",24,25,26,"gap",50]' },
      { call: "pageSlots(50, 50)", result: '[1,"gap",46,47,48,49,50]' },
      { call: "pageSlots(3, 5)", result: "[1,2,3,4,5]" },
      { call: "pageSlots(99, 50)", result: "same as page 50" },
    ],
    fixes: [
      "Constant length on every page. Near an edge the sibling window would otherwise collapse — at page 1 it runs backwards and produces nothing — so those cases widen the visible run instead. The tests caught this one too.",
      "A gap is only drawn when it hides more than one page. An ellipsis standing in for a single number is strictly worse than the number.",
      "current is clamped, so an out-of-range page from a URL does not produce a broken row.",
    ],
  },
  {
    slug: "card-number",
    tested: true,
    registryName: "card-number",
    title: "Card number",
    tagline: "Grouping, brand detection and a checksum",
    why: "Formatting and a checksum only. Nothing here stores or transmits a card, and a passing checksum means the digits are internally consistent — not that the card exists.",
    exports: [
      { name: "formatCardNumber", signature: "(input: string) => string", note: "Groups by brand: Amex is 4-6-5, not 4-4-4-4." },
      { name: "detectBrand", signature: "(input: string) => CardBrand", note: "From the prefix, as the person types." },
      { name: "luhn", signature: "(input: string) => boolean", note: "The checksum alone." },
      { name: "isPlausibleCard", signature: "(input: string) => boolean", note: "Checksum and a length the brand actually uses." },
    ],
    examples: [
      { call: 'formatCardNumber("4111111111111111")', result: '"4111 1111 1111 1111"' },
      { call: 'formatCardNumber("378282246310005")', result: '"3782 822463 10005"' },
      { call: 'detectBrand("3056")', result: '"diners"' },
      { call: 'detectBrand("2221")', result: '"mastercard"' },
      { call: 'luhn("4111111111111112")', result: "false" },
      { call: 'isPlausibleCard("4111111111111111111")', result: "false" },
    ],
    fixes: [
      "Amex groups 4-6-5. Forcing every brand into 4-4-4-4 is the most common card field bug there is.",
      "Brand rules are ordered so the specific ones win: Diners and Amex both start with 3.",
      "isPlausibleCard checks the length against the brand as well as the checksum, so a nineteen-digit number with a valid checksum is still rejected as a Visa.",
      "Groups a partial number as it is typed, rather than waiting for a complete one.",
    ],
  },
  {
    slug: "slug",
    tested: true,
    registryName: "slug",
    title: "Slug",
    tagline: "URL slugs that handle an alphabet they have never seen",
    why: "Turning a title into a URL. The usual version carries a lookup table of accented characters, which works for the languages whoever wrote it thought of.",
    exports: [
      { name: "slugify", signature: "(input: string, opts?) => string", note: "Lowercase, separated, accent-free." },
      { name: "uniqueSlug", signature: "(base, taken, opts?) => string", note: "Appends -2, -3 until free." },
    ],
    examples: [
      { call: 'slugify("Zürich Café")', result: '"zurich-cafe"' },
      { call: 'slugify("Straße")', result: '"strasse"' },
      { call: 'slugify("Łódź")', result: '"lodz"' },
      { call: 'slugify("the quick brown fox", { maxLength: 13 })', result: '"the-quick"' },
      { call: 'uniqueSlug("post", ["post","post-2"])', result: '"post-3"' },
    ],
    fixes: [
      "Accents are decomposed with NFD and the combining marks stripped, rather than mapped from a table — so any script that decomposes is handled without an entry per character.",
      "The handful that do not decompose are named explicitly: ß, æ, ø, ł and friends have no base letter to fall back to.",
      "maxLength never cuts mid-word. It drops back to the last separator.",
    ],
  },


  {
    slug: "relative-time",
    tested: true,
    registryName: "relative-time",
    title: "Relative time",
    tagline: "Yesterday is a date, not a number of hours",
    why: "\"3 days ago\". Built on Intl.RelativeTimeFormat, which knows the grammar of every locale it supports — including the languages whose plural rule is not one-versus-many, and the ones that inflect the unit rather than prefixing a word. A hand-rolled version is English-only however many strings it collects.",
    exports: [
      { name: "relativeTime", signature: "(value, opts?) => string", note: "Date, timestamp or parseable string." },
      { name: "relativeTimeTtl", signature: "(value, now?) => number", note: "Seconds until the text would change, for a live ticker." },
    ],
    examples: [
      { call: 'relativeTime(sixPmYesterday)', result: '"yesterday"' },
      { call: 'relativeTime(twoAmToday)', result: '"10 hours ago"' },
      { call: 'relativeTime(halfPastMidnight)', result: '"1 hour ago"' },
      { call: 'relativeTime(d, { style: "narrow" })', result: '"3d ago"' },
      { call: 'relativeTime(jan31, { now: mar1 })', result: '"last month"' },
    ],
    fixes: [
      "The day unit is chosen by calendar DATE, not elapsed hours. Something from six yesterday evening is eighteen hours old and it is still yesterday — dividing by 86400 calls it \"18 hours ago\". The tests caught this one.",
      "A day is also 23 or 25 hours across a daylight-saving change, so elapsed seconds misreport the count even when nobody has crossed a month boundary.",
      "Something forty minutes old that happened to cross midnight still reads in hours. \"Yesterday\" would be technically true and useless.",
      "Months are counted in calendar fields. 31 January to 1 March is 29 or 30 days depending on the year; both are last month, and only comparing year and month gets that right.",
      "numeric: \"auto\" is the default, which is what produces \"yesterday\" rather than \"1 day ago\" in locales that have a word for it.",
    ],
  },
  {
    slug: "format-bytes",
    tested: true,
    registryName: "format-bytes",
    title: "Format bytes",
    tagline: "1024 bytes is a KiB, not a KB",
    why: "A file size, written out. Almost every implementation divides by 1024 and labels the result KB, which is simply the wrong unit — that is a KiB. Either divide by 1000 and say kB, or divide by 1024 and say KiB.",
    exports: [
      { name: "formatBytes", signature: "(bytes: number, opts?) => string", note: "Binary units by default." },
    ],
    examples: [
      { call: "formatBytes(1024)", result: '"1.0 KiB"' },
      { call: "formatBytes(1000, { binary: false })", result: '"1.0 kB"' },
      { call: "formatBytes(1048575)", result: '"1.0 MiB"' },
      { call: "formatBytes(-2048)", result: '"-2.0 KiB"' },
      { call: "formatBytes(900)", result: '"900 B"' },
    ],
    fixes: [
      "Binary and decimal units are both correct and both available, and each is labelled honestly. The default is binary, because a size on disk is.",
      "Rounding can promote the unit: 1048575 bytes is 1023.99… KiB, which at one decimal reads \"1024.0 KiB\". It becomes 1.0 MiB instead.",
      "Negative sizes are real — a delta, an amount freed — and taking the log of one gives NaN, so the sign is carried separately.",
      "Whole bytes get no decimal places. \"900.0 B\" is noise.",
      "The number goes through toLocaleString, so the decimal separator is the reader's rather than always a point.",
    ],
  },
  {
    slug: "contrast",
    tested: true,
    registryName: "contrast",
    title: "Contrast",
    tagline: "Parses what the browser actually returns",
    why: "WCAG contrast, and the colour parsing it depends on. Written after getting this wrong by hand on this very site: a checker that reads the numbers in color(srgb 1 1 1 / 0.55) as 0-255 turns white into black and reports 1.65 for text that is perfectly legible. Browsers return that syntax from getComputedStyle whenever color-mix is involved, which on a themed site is most of the time.",
    exports: [
      { name: "parseColor", signature: "(input) => Rgba | null", note: "hex, rgb(), hsl(), color(srgb …), keywords." },
      { name: "contrastRatio", signature: "(fg, bg) => number", note: "1 to 21, alpha composited first." },
      { name: "meetsAA", signature: "(fg, bg, opts?) => boolean", note: "4.5, or 3 for large text." },
      { name: "contrastGrade", signature: "(fg, bg) => string", note: "AAA, AA, AA Large or Fail." },
    ],
    examples: [
      { call: 'parseColor("color(srgb 1 1 1 / 0.55)")', result: "{ r: 255, g: 255, b: 255, a: 0.55 }" },
      { call: 'parseColor("rgb(18 52 86 / 50%)")', result: "{ r: 18, g: 52, b: 86, a: 0.5 }" },
      { call: 'contrastRatio("#000", "#fff")', result: "21" },
      { call: 'contrastRatio("rgba(0,0,0,0.5)", "#fff")', result: "3.98" },
      { call: 'contrastGrade("#bbb", "#fff")', result: '"Fail"' },
    ],
    fixes: [
      "color(srgb …) carries components from 0 to 1, not 0 to 255. Reading them as bytes is the mistake this file exists to stop, and it is easy to make because the result looks like a number either way.",
      "A translucent foreground is composited onto its background before the ratio is taken. Comparing it raw reports a contrast the text does not have, which is how 50% black on white scores 21 instead of 3.98.",
      "Accepts every shape a browser or stylesheet realistically produces, including the space-and-slash syntax that getComputedStyle now favours over commas.",
      "Returns null for anything it does not recognise rather than guessing a colour, so a typo surfaces instead of silently scoring.",
    ],
  },
  {
    slug: "truncate",
    tested: true,
    registryName: "truncate",
    title: "Truncate",
    tagline: "Counts what a reader counts",
    why: "Shortening text to fit. String.length counts UTF-16 code units, so \"👍\".length is 2 and slicing at 1 leaves a lone surrogate the browser draws as a box. Counting code points fixes that and is still wrong: a family emoji is seven code points joined by zero-width joiners, and cutting between them turns one family into several people.",
    exports: [
      { name: "truncate", signature: "(input, max, opts?) => string", note: "Grapheme-aware, with an optional word boundary." },
      { name: "truncateMiddle", signature: "(input, max, opts?) => string", note: "For paths and hashes, where both ends matter." },
      { name: "graphemeLength", signature: "(input, locale?) => number", note: "Length as a reader would count it." },
    ],
    examples: [
      { call: 'graphemeLength("👨‍👩‍👧‍👦")', result: "1" },
      { call: '"👨‍👩‍👧‍👦".length', result: "11" },
      { call: 'truncate("ab👨‍👩‍👧‍👦cd", 4)', result: '"ab👨‍👩‍👧‍👦…"' },
      { call: 'truncate("hello world", 9, { wordBoundary: true })', result: '"hello…"' },
      { call: 'truncateMiddle("/usr/local/share/app/config.json", 20)', result: '"/usr/local…nfig.json"' },
    ],
    fixes: [
      "Segments by grapheme cluster with Intl.Segmenter, which is the unit a reader perceives — emoji sequences, skin tones, flags and combining accents all count as one.",
      "Falls back to code points where Segmenter is missing. That keeps surrogate pairs whole, which is better than nothing, and it is not equivalent — joined sequences can still separate.",
      "The ellipsis counts against the limit by default, so the result is never longer than the number you asked for.",
      "At least one grapheme always survives. An ellipsis on its own tells the reader nothing.",
      "Word-boundary mode only backs up if something is left, so a single long word still truncates rather than disappearing.",
    ],
  },
  {
    slug: "plural",
    tested: true,
    registryName: "plural",
    title: "Plural",
    tagline: "n === 1 is wrong in most languages",
    why: "Choosing a plural form. The line almost every app ships — n === 1 ? \"item\" : \"items\" — assumes every language has exactly two, which is true of English and false of most of the rest. Polish has three, Russian three, Arabic six. Intl.PluralRules is the lookup that knows which category a number falls into, and it is already in the platform.",
    exports: [
      { name: "plural", signature: "(n, forms, opts?) => string", note: "# is replaced with the number." },
      { name: "pluralize", signature: "(n, singular, plural?, opts?) => string", note: "The English shorthand." },
      { name: "ordinal", signature: "(n, locale?) => string", note: "1st, 2nd, 3rd, 4th." },
    ],
    examples: [
      { call: 'pluralize(3, "file")', result: '"3 files"' },
      { call: 'pluralize(1, "entry", "entries")', result: '"1 entry"' },
      { call: 'plural(2, plForms, { locale: "pl" })', result: '"2 pliki"' },
      { call: 'plural(5, plForms, { locale: "pl" })', result: '"5 plików"' },
      { call: 'ordinal(22)', result: '"22nd"' },
      { call: 'ordinal(2, { locale: "fr-FR", suffixes: { one: "er", other: "e" } })', result: '"2e"' },
    ],
    fixes: [
      "Selects the form with Intl.PluralRules, so a locale with three or six categories gets the right one instead of a two-way guess.",
      "Russian takes the singular form at 21 and the few form at 22 — a rule no amount of English intuition produces.",
      "Falls back to `other` when a locale selects a category the caller did not supply, so a missing form renders a word rather than the string \"undefined\".",
      "The count can be substituted separately, so \"1.2k files\" works without the formatter and the plural rule fighting over the same number.",
    ],
  },
  {
    slug: "natural-sort",
    tested: true,
    registryName: "natural-sort",
    title: "Natural sort",
    tagline: "file10 goes after file9",
    why: "Sorting strings the way a person reads them. The default sort compares code unit by code unit, so file10 lands before file2 because \"1\" is less than \"2\" — and every accented letter sorts after z, because that is where it sits in the code points.",
    exports: [
      { name: "naturalSort", signature: "(items, key?, opts?) => T[]", note: "Returns a new array; never mutates." },
      { name: "naturalCompare", signature: "(opts?) => (a, b) => number", note: "The comparator on its own." },
    ],
    examples: [
      { call: '["file2","file10"].sort()', result: '["file10","file2"]' },
      { call: 'naturalSort(["file2","file10"])', result: '["file2","file10"]' },
      { call: 'naturalSort(["v1.9.0","v1.10.0"])', result: '["v1.9.0","v1.10.0"]' },
      { call: 'naturalSort(rows, r => r.name)', result: "sorted by that key" },
      { call: 'naturalSort(["éclair","eagle"], { locale: "fr" })', result: '["eagle","éclair"]' },
    ],
    fixes: [
      "Intl.Collator with numeric:true compares digit RUNS as numbers, which is what anyone looking at a file list expects.",
      "Accents and case follow the reader's locale rather than the code points, so éclair sorts next to eagle instead of after zebra.",
      "Returns a new array. Array.prototype.sort reorders in place, so sorting a prop rearranges the caller's own data behind its back and surfaces later as a stale render somewhere unrelated.",
      "At base sensitivity \"a\" and \"A\" compare equal, and because the sort is stable those ties keep the order they arrived in. That is documented on the option rather than left to be discovered.",
      "Collators are cached per locale, because constructing one is not cheap and a comparator is called O(n log n) times.",
    ],
  },
  {
    slug: "compact-number",
    registryName: "compact-number",
    title: "formatCompact",
    kind: "function",
    tested: true,
    tagline: "1M, not 1000.0K, and \u4e07 where that is the unit",
    why: "Divide by a thousand, index a suffix array, append. It is five lines and it is wrong twice: it picks the unit before rounding, so 999,999 prints as 1000.0K instead of 1M, and its suffix table is English, so it cannot render 12,000 as 1.2\u4e07 for a Japanese reader. Intl already knows both.",
    exports: [
      { name: "formatCompact", signature: "(value, options?) => string", note: "Falls back to the full form below the threshold." },
      { name: "compactWithExact", signature: "(value, options?) => { compact, exact }", note: "Both strings, one locale, for a title attribute." },
    ],
    examples: [
      { call: 'formatCompact(999999, { locale: "en-US" })', result: '"1M"' },
      { call: 'formatCompact(1240, { locale: "en-US" })', result: '"1.24K"' },
      { call: 'formatCompact(-1500, { locale: "en-US" })', result: '"-1.5K"' },
      { call: 'formatCompact(5000, { locale: "en-US", threshold: 10000 })', result: '"5,000"' },
    ],
    usage: `formatCompact(999_999)              // "1M"  \u2014 not "1000.0K"
formatCompact(1240)                  // "1.24K"
formatCompact(12_000, { locale: "ja-JP" })   // "1.2\u4e07"
formatCompact(5000, { threshold: 10_000 })   // "5,000"`,
    fixes: [
      "The unit is chosen after rounding. 999,999 is 1M and 999,999,999 is 1B, which is where the hand-rolled version prints 1000.0K.",
      "Locale-aware, so a Japanese reader gets 1.2\u4e07 \u2014 that language groups by ten-thousands and no K/M/B table can express it.",
      "Negatives compact on their magnitude, so -1,500 gives -1.5K instead of falling through to the full form for being below the threshold.",
      "A threshold below which the number is written out in full, because 1,240 reads better than 1.24K in a column of exact figures.",
      "Non-finite input returns a dash rather than the string \"NaN\" appearing in your interface.",
      "compactWithExact builds both strings through one locale, so the tooltip and the label cannot disagree about the thousands separator.",
    ],
  },
  {
    slug: "format-currency",
    registryName: "format-currency",
    title: "formatCurrency",
    kind: "function",
    tested: true,
    tagline: "Not every currency has two decimal places",
    why: "Payment APIs hand you minor units \u2014 Stripe\u2019s amount, for one \u2014 and almost every app divides by 100. That is correct for the dollar and wrong for about twenty-five currencies: \u00a51,000 becomes \u00a510, and 1,000 Bahraini fils becomes 10 dinars instead of 1. The exponent is asked of Intl rather than kept in a table that drifts.",
    exports: [
      { name: "formatCurrency", signature: "(amount, currency, options?) => string", note: "Amount in MAJOR units." },
      { name: "formatMinorUnits", signature: "(minor, currency, options?) => string", note: "Straight from a payment API amount." },
      { name: "fromMinorUnits", signature: "(minor, currency) => number", note: "" },
      { name: "toMinorUnits", signature: "(major, currency) => number", note: "Rounds, so 19.99 does not become 1998." },
      { name: "minorUnitExponent", signature: "(currency) => number", note: "0 for JPY, 2 for USD, 3 for BHD." },
    ],
    examples: [
      { call: 'minorUnitExponent("JPY")', result: '0' },
      { call: 'minorUnitExponent("BHD")', result: '3' },
      { call: 'fromMinorUnits(1000, "JPY")', result: '1000' },
      { call: 'toMinorUnits(19.99, "USD")', result: '1999' },
      { call: 'formatMinorUnits(1999, "USD", { locale: "en-US" })', result: '"$19.99"' },
    ],
    usage: `formatMinorUnits(1999, "USD", { locale: "en-US" })  // "$19.99"
formatMinorUnits(1000, "JPY", { locale: "ja-JP" })  // "\uffe51,000" \u2014 not \uffe510

// the locale and the currency are different things
formatCurrency(1234.56, "USD", { locale: "de-DE" })  // "1.234,56 $"`,
    fixes: [
      "The minor-unit exponent comes from Intl, so JPY resolves to 0 and BHD to 3. Dividing everything by 100 is the single most common money bug in a checkout.",
      "toMinorUnits rounds rather than truncating. 19.99 \u00d7 100 is 1998.9999999999998 in binary floating point, and truncating that bills the customer a cent short.",
      "Locale and currency are separate arguments, because they are separate things. A German reader looking at a dollar price should see 1.234,56 \u00a0$, and inferring one from the other is how a price ends up formatted for the wrong country.",
      "A round trip through minor units is exact for the three-decimal and zero-decimal currencies too, which is what the tests actually pin.",
      "An unknown currency code returns a sensible exponent instead of throwing, so a bad code cannot take down a checkout page mid-render.",
      "A non-finite amount renders a dash rather than the string \"NaN\" appearing where a price should be.",
    ],
  },
  {
    slug: "safe-json",
    registryName: "safe-json",
    title: "safeParse",
    kind: "function",
    tested: true,
    tagline: "JSON.parse that cannot reach Object.prototype",
    why: "{\"__proto__\":{\"isAdmin\":true}} is valid JSON. Parsed, it looks like an empty object \u2014 then a naive deep merge gives every object in the process an isAdmin. That is CWE-1321, and it has shipped in lodash, minimist and jQuery. The one place every path goes through is the parse, so that is where it is closed.",
    exports: [
      { name: "safeParse", signature: "(text, options?) => T | undefined", note: "Never throws; drops polluting keys." },
      { name: "isValidJson", signature: "(text) => boolean", note: "" },
      { name: "safeStringify", signature: "(value, options?) => string", note: "Survives circular references and BigInt." },
    ],
    examples: [
      { call: 'safeParse(\'{"__proto__":{"isAdmin":true},"ok":1}\')', result: '{"ok":1}' },
      { call: 'safeParse("not json", { fallback: null })', result: 'null' },
      { call: 'isValidJson("[]")', result: 'true' },
    ],
    usage: `const config = safeParse(localStorage.getItem("prefs"), { fallback: {} })

// valid JSON, and harmless here \u2014 the key never reaches the object
safeParse('{"__proto__":{"isAdmin":true},"ok":1}')   // { ok: 1 }`,
    fixes: [
      "A reviver drops __proto__, constructor and prototype, so the dangerous key is deleted before it can reach an object. The test does not just check the parsed shape \u2014 it runs the parsed value through a naive deep merge and asserts Object.prototype is still clean.",
      "Keys that only look alarming \u2014 protoType, _proto_, construct \u2014 are left alone, because a guard that eats ordinary data is its own bug.",
      "Nothing throws. Bad text, empty text, null and undefined all return the fallback, which is what you want at the three places this is always called: localStorage, a query string, and an API response.",
      "safeStringify survives a circular reference and a BigInt. Both throw in JSON.stringify, and both turn up in exactly the place it is used most \u2014 a catch block writing a log line, where losing the log to a second error is worse than losing a field.",
      "The guard can be turned off explicitly for text you produced yourself, rather than being something you have to work around.",
    ],
  },
  {
    slug: "format-list",
    registryName: "format-list",
    title: "formatList",
    kind: "function",
    tested: true,
    tagline: "\u201ca, b and c\u201d in the reader\u2019s language, not in English",
    why: "items.join(\", \") with a hand-placed \u201c and \u201d is the usual version, and it is English wearing a trenchcoat. Spanish switches y to e before an i- sound, German wants und, Japanese uses a different separator entirely, and whether a comma precedes the conjunction is a per-locale convention rather than a house style. Intl.ListFormat knows all of it.",
    exports: [
      { name: "formatList", signature: "(items, options?) => string", note: "and / or / unit, with an optional max." },
      { name: "summariseList", signature: "(items, max, options?) => string", note: "The same thing with max up front." },
    ],
    examples: [
      { call: 'formatList(["a","b","c"], { locale: "en-GB" })', result: '"a, b and c"' },
      { call: 'formatList(["a","b","c"], { locale: "es-ES" })', result: '"a, b y c"' },
      { call: 'formatList(["a","b","c"], { locale: "de-DE" })', result: '"a, b und c"' },
      { call: 'formatList(["a","b","c"], { locale: "en-GB", type: "or" })', result: '"a, b or c"' },
      { call: 'formatList(["a","b","c","d"], { locale: "en-GB", max: 2 })', result: '"a, b and 2 others"' },
      { call: 'formatList(["a","b","c"], { locale: "en-GB", max: 2 })', result: '"a, b and 1 other"' },
    ],
    usage: `formatList(["Ana", "Bo", "Cy"])                    // "Ana, Bo and Cy"
formatList(tags, { type: "or" })                   // "red, green or blue"
formatList(files, { max: 2 })                      // "a.ts, b.ts and 4 others"`,
    fixes: [
      "The separator and the conjunction both come from the locale, so Spanish gets y, German und and French et \u2014 and the Oxford comma follows the locale\u2019s own convention rather than your opinion.",
      "Zero, one and two items are handled as what they are. A template built for three or more produces \u201c, and b\u201d for two, which is the bug you only see once the list is short.",
      "The overflow entry is itself a list item, so the locale\u2019s separator and conjunction apply to it too \u2014 rather than bolting \u201cand 3 others\u201d onto the end with an English comma.",
      "That overflow phrase is supplied, not inferred. Intl can order and join a list in any language but has no phrase for \u201cand N others\u201d, and guessing one in English inside a French sentence is worse than asking for it.",
      "Blank and whitespace-only entries are dropped rather than rendered as an empty slot, which is what an array built from optional fields usually contains.",
      "If Intl.ListFormat is missing it falls back to a plain join. A list without its conjunction still reads; an exception in the middle of a sentence does not.",
    ],
  },
  {
    slug: "waterfall",
    registryName: "waterfall-layout",
    title: "layoutWaterfall",
    kind: "function",
    tested: true,
    tagline: "Where each bar starts and ends \u2014 and whether the total is a lie",
    why: "Waterfall arithmetic looks trivial until a stated total disagrees with the steps above it. Every bar is still drawn at a plausible height, so nothing about the picture gives it away. This returns the discrepancy instead of painting over it.",
    exports: [
      { name: "layoutWaterfall", signature: "(steps) => WaterfallBar[]", note: "Each bar's start, end and any mismatch." },
    ],
    examples: [
      { call: 'layoutWaterfall([{ label: "a", value: 100 }, { label: "b", value: -30 }]).map((b) => b.end)', result: '[100,70]' },
      { call: 'layoutWaterfall([{ label: "o", value: 100, total: true }]).every((b) => b.mismatch === undefined)', result: 'true' },
      { call: 'layoutWaterfall([{ label: "o", value: 100, total: true }, { label: "a", value: 20 }, { label: "c", value: 125, total: true }])[2].mismatch', result: '5' },
    ],
    usage: `const bars = layoutWaterfall([
  { label: "Opening", value: 1840, total: true },
  { label: "New",     value: 412 },
  { label: "Churn",   value: -214 },
  { label: "Closing", value: 2038, total: true },
])

bars.filter((b) => b.mismatch !== undefined)   // [] when it reconciles`,
    fixes: [
      "A stated total is compared with the running sum and the difference is returned. That is the whole point: it is the one error in a waterfall that no amount of looking will reveal.",
      "An opening total is a baseline rather than a failed reconciliation, because nothing precedes it to disagree with.",
      "The comparison uses an epsilon, so 0.1 + 0.2 does not report a correct chart as broken.",
      "A stated total carries forward to the steps after it, so the chart shows the figure it was given rather than silently correcting it.",
      "Negative steps run downward from where the previous one ended, which is the arithmetic every hand-rolled version gets subtly wrong at the first drop.",
    ],
  },
  {
    slug: "maintenance-countdown",
    registryName: "maintenance-countdown",
    title: "minutesUntil",
    kind: "function",
    tested: true,
    tagline: "A countdown that clamps, and a backoff that caps",
    why: "Two small pieces of arithmetic that only matter when everything else has already gone wrong \u2014 which is exactly when getting them wrong reads as a second failure.",
    exports: [
      { name: "minutesUntil", signature: "(until, now) => number | null", note: "Rounds up, clamps at zero." },
      { name: "backoffDelay", signature: "(attempt, base, max) => number", note: "Capped after doubling, not before." },
    ],
    examples: [
      { call: 'minutesUntil(90000, 0)', result: '2' },
      { call: 'minutesUntil(-1, 0)', result: '0' },
      { call: 'backoffDelay(2, 1000, 60000)', result: '4000' },
      { call: 'backoffDelay(2000, 1000, 60000)', result: '60000' },
    ],
    usage: `minutesUntil(deadline, Date.now())   // 2 for 90 seconds, 0 once passed
backoffDelay(0, 15_000, 300_000)     // 15s
backoffDelay(9, 15_000, 300_000)     // 300s, not two hours`,
    fixes: [
      "Minutes round up, so 90 seconds reads as 2 rather than showing 1 and then sitting there for a minute looking stuck.",
      "A passed deadline clamps to zero instead of going negative. \u201c\u22123 minutes\u201d tells the reader the page is broken as well as the service.",
      "The backoff cap is applied after the doubling. Folded in, an absurd attempt count multiplies by Infinity and returns NaN \u2014 which becomes a timer that never fires.",
      "A negative or non-finite attempt falls back to the base delay rather than producing a nonsense interval.",
      "Non-finite times return null, so a bad date renders as no countdown instead of NaN.",
    ],
  },
  {
    slug: "async-state",
    registryName: "async-state",
    title: "asyncReducer",
    kind: "function",
    tested: true,
    tagline: "The slow first request cannot overwrite the fast second",
    why: "Fire request A, then B. A is slower, resolves last, and its answer overwrites B\u2019s \u2014 so the screen shows the result of a query the user already moved on from. Debouncing makes it rarer and does not fix it. Every run carries a sequence number and anything older than the latest is discarded.",
    exports: [
      { name: "asyncReducer", signature: "(state, event, options?) => state", note: "Pure. The whole contract." },
      { name: "initialAsyncState", signature: "(data?) => state", note: "Seeded data starts in success, not idle." },
    ],
    examples: [
      { call: 'initialAsyncState().status', result: '"idle"' },
      { call: 'initialAsyncState("seeded").status', result: '"success"' },
      { call: 'asyncReducer(initialAsyncState(), { type: "start", seq: 1 }).status', result: '"pending"' },
      { call: 'asyncReducer(asyncReducer(asyncReducer(initialAsyncState(), { type: "start", seq: 1 }), { type: "start", seq: 2 }), { type: "resolve", seq: 1, data: "late" }).data', result: 'undefined' },
    ],
    usage: `// A resolves after B; its result is dropped
let s = initialAsyncState()
s = asyncReducer(s, { type: "start", seq: 1 })
s = asyncReducer(s, { type: "start", seq: 2 })
s = asyncReducer(s, { type: "resolve", seq: 2, data: "B" })
s = asyncReducer(s, { type: "resolve", seq: 1, data: "A" })   // ignored
s.data   // "B"`,
    fixes: [
      "A resolution from a superseded run is discarded, so the answer on screen is always the answer to the latest question. This is the bug, and aborting alone does not fix it \u2014 a request already past the network cannot be un-resolved.",
      "A late rejection is dropped for the same reason. Otherwise a cancelled search shows an error for a query nobody is waiting on.",
      "Previous data stays visible while refetching by default. Clearing it makes a list flash empty on every refresh, which reads as a bug even though it is only a loading state.",
      "A failed refresh keeps what was on screen rather than blanking the page to show an error alone.",
      "Cancelling settles the status instead of leaving it pending \u2014 a cancelled run that stays pending is a spinner that never stops.",
      "An out-of-order start cannot revive an older run, which is what happens when two effects fire in an order you did not plan.",
      "Resolving with undefined is still a success. Treating it as idle is how an empty but valid response renders as a permanent loading state.",
    ],
  },
]

export const HOOKS: UtilEntry[] = [
  {
    kind: "hook",
    slug: "use-resize-observer",
    registryName: "use-resize-observer",
    title: "useResizeObserver",
    tagline: "Without the console error everyone has seen",
    why: "Element size as state. \"ResizeObserver loop completed with undelivered notifications\" is not a bug in ResizeObserver — it means the callback changed layout, which produced another resize, which ran the callback again, and the browser gave up after a frame of that. Setting React state from inside the callback is exactly that pattern, because the re-render it causes can resize the element being observed.",
    exports: [
      { name: "useResizeObserver", signature: "(options?) => [ref, { width, height }]", note: "Attach ref to the element to watch." },
    ],
    examples: [],
    usage: `const [ref, { width }] = useResizeObserver<HTMLDivElement>({
  threshold: 1,            // ignore sub-pixel jitter
  box: "border-box",       // padding and borders included
})

<div ref={ref}>{width > 640 ? <Wide /> : <Narrow />}</div>`,
    fixes: [
      "The state update is deferred to the next animation frame. The observation finishes, the frame ends, and the change lands in a fresh one where it cannot feed back into the same delivery — which is what breaks the loop the console complains about.",
      "Reads borderBoxSize rather than contentRect. contentRect is the original API and reports the content box only, so padding and borders are simply missing from it, which is rarely what you wanted to measure.",
      "Falls back to contentRect where the boxSize arrays are absent, which Safari lacked for a long time.",
      "A threshold skips sub-pixel churn, so a layout that jitters by a fraction of a pixel does not re-render on every frame.",
      "Pending frames are cancelled on unmount alongside the observer, so nothing lands after the component is gone.",
    ],
  },
  {
    kind: "hook",
    slug: "use-debounced-value",
    registryName: "use-debounced-value",
    title: "useDebouncedValue",
    tagline: "Debounce the value, and the stale closure cannot happen",
    why: "Debouncing a callback is where stale closures come from: the debounced function is created once and captures whatever props and state existed at that moment, then fires later with values that have since moved on. A debounced value has nothing to capture — it is just state arriving late — so the bug is not avoided, it is unreachable.",
    exports: [
      { name: "useDebouncedValue", signature: "(input, delay?, opts?) => { value, pending, flush, cancel }", note: "pending is for a \"typing…\" hint." },
    ],
    examples: [],
    usage: `const { value: q, pending } = useDebouncedValue(input, 300, {
  maxWait: 1500,  // settle at least this often while typing continues
})

useEffect(() => { search(q) }, [q])`,
    fixes: [
      "maxWait means continuous typing still settles. Without it the timer is pushed back on every keystroke and nothing is ever emitted — a search box that never searches while you keep typing.",
      "The first render does not start a timer or spend the leading edge. An initial value is not a change.",
      "Every timer is cleared on unmount, including the maxWait one that is deliberately left running between changes.",
      "pending exposes the gap between what was typed and what has been acted on, which is the thing a spinner should actually be bound to.",
      "flush and cancel are both there, because a form submit should not wait out the delay and a cleared field should not fire a search for what was there before.",
    ],
  },
  {
    kind: "hook",
    slug: "use-media-query",
    registryName: "use-media-query",
    title: "useMediaQuery",
    tagline: "A media query as state, without the hydration flash",
    why: "The usual implementation returns false during render on the server and corrects itself in an effect, so a desktop layout paints for one frame on a phone and React logs a hydration mismatch. useSyncExternalStore takes a separate server snapshot, so the server renders a value you chose rather than a wrong one.",
    exports: [
      { name: "useMediaQuery", signature: "(query: string, defaultValue?: boolean) => boolean", note: "defaultValue is what the server and first client render both see." },
    ],
    examples: [],
    usage: `const isPhone = useMediaQuery("(max-width: 640px)", true)
// mobile-first product, so the likelier case is the default -
// the server renders the phone layout and never flips`,
    fixes: [
      "No hydration mismatch and no first-frame flash, because the server snapshot is explicit rather than assumed false.",
      "Keeps the Safari 14 addListener spelling. It is deprecated, not absent, and dropping it breaks a browser people still use.",
      "Returns the default rather than throwing where matchMedia does not exist.",
    ],
  },
  {
    kind: "hook",
    slug: "use-local-storage",
    registryName: "use-local-storage",
    title: "useLocalStorage",
    tagline: "Persisted state that survives bad data and other tabs",
    why: "Three things usually break: it throws on the server, it crashes the tree when the stored JSON will not parse, and it goes out of step with other tabs. The storage event also only fires in other tabs, so two components in this one would never hear each other without a local emitter.",
    exports: [
      { name: "useLocalStorage", signature: "(key, initialValue, options?) => [value, setValue, remove]", note: "setValue takes a value or an updater, like useState." },
    ],
    examples: [],
    usage: `const [theme, setTheme, reset] = useLocalStorage("theme", "dark")

setTheme((t) => (t === "dark" ? "light" : "dark"))
reset() // back to "dark", key removed`,
    fixes: [
      "The snapshot is the raw string, not the parsed value. Parsing in the snapshot returns a new object every call and useSyncExternalStore then loops forever comparing them by identity.",
      "Corrupt or hand-edited data falls back to the initial value instead of taking the page down.",
      "A module-level emitter keeps components in the same tab in step; the storage event only covers other tabs.",
      "Reads and writes are wrapped, because Safari private mode throws on access rather than returning null.",
    ],
  },
  {
    kind: "hook",
    slug: "use-click-outside",
    registryName: "use-click-outside",
    title: "useClickOutside",
    tagline: "Dismiss on a press that starts outside",
    why: "Listens on pointerdown rather than click. A click only lands once the button is released over the same element, so a press that starts outside and drifts in, or content that reflows mid-press, fires late or not at all. pointerdown also covers mouse, touch and pen in one listener instead of the usual mousedown plus touchstart pair.",
    exports: [
      { name: "useClickOutside", signature: "(refs, handler, enabled?) => void", note: "Takes one ref or several." },
    ],
    examples: [],
    usage: `const menu = useRef<HTMLDivElement>(null)
const trigger = useRef<HTMLButtonElement>(null)

// both, or clicking the trigger to close reopens it immediately
useClickOutside([menu, trigger], () => setOpen(false), open)`,
    fixes: [
      "Accepts several refs, because a dropdown in a portal is visually inside the menu but a DOM sibling of it.",
      "Ignores targets already detached from the document, so an item that removes itself on click does not read as a click away.",
      "Listens in the capture phase, so a stopPropagation deeper in the tree cannot silently disable dismissal.",
    ],
  },
  {
    kind: "hook",
    slug: "use-copy-to-clipboard",
    registryName: "use-copy-to-clipboard",
    title: "useCopyToClipboard",
    tagline: "Copy that works off HTTPS too",
    why: "navigator.clipboard is undefined on any page not served over HTTPS, which includes most staging boxes and every LAN address a phone tests against. The usual one-liner silently does nothing in exactly the places people test it.",
    exports: [
      { name: "useCopyToClipboard", signature: "(options?) => { copy, copied, error }", note: "copy returns a boolean; copied resets itself." },
    ],
    examples: [],
    usage: `const { copy, copied } = useCopyToClipboard({ timeout: 2000 })

<button onClick={() => copy(snippet)}>
  {copied ? "Copied" : "Copy"}
</button>`,
    fixes: [
      "Falls back to a hidden textarea and execCommand in an insecure context. Deprecated, and still the only thing that works there.",
      "Restores whatever the user had selected afterwards. Copying should not clear their highlight.",
      "The reset timer is cleared on unmount, so it never sets state on a gone component.",
      "Reports failure rather than showing Copied when the browser refused.",
    ],
  },
  {
    kind: "hook",
    slug: "use-intersection-observer",
    registryName: "use-intersection-observer",
    title: "useIntersectionObserver",
    tagline: "On-screen state without rebuilding the observer",
    why: "The thing that usually goes wrong is the dependency array. Passing threshold: [0, 0.5, 1] inline creates a new array every render, so the effect tears the observer down and builds a new one on every render, for every observed element on the page.",
    exports: [
      { name: "useIntersectionObserver", signature: "(options?) => [ref, isIntersecting, entry]", note: "Attach ref to the element you want watched." },
    ],
    examples: [],
    usage: `const [ref, visible] = useIntersectionObserver({
  threshold: [0, 0.5, 1],   // inline array is safe here
  freezeOnceVisible: true,  // reveal-on-scroll: stop after the first time
})

<section ref={ref} data-visible={visible} />`,
    fixes: [
      "The threshold array is serialised, so the observer is rebuilt only when the values actually change rather than on every render.",
      "freezeOnceVisible disconnects after the first appearance. Most implementations leave the observer running for the life of the page.",
      "Does nothing rather than throwing where IntersectionObserver is unavailable.",
    ],
  },
  {
    kind: "hook",
    slug: "use-keyboard-shortcut",
    tested: true,
    registryName: "use-keyboard-shortcut",
    title: "useKeyboardShortcut",
    tagline: "Shortcuts that know what platform they are on",
    why: "mod means Command on Apple platforms and Control everywhere else, which is the distinction most implementations skip: they hardcode ctrlKey and the shortcut then fights the system on a Mac. The matcher is a pure function, exported separately, so this is the rare hook that can be properly tested.",
    exports: [
      { name: "useKeyboardShortcut", signature: "(shortcut, handler, options?) => void", note: "One combo or several." },
      { name: "matchesShortcut", signature: "(combo, event, isApple) => boolean", note: "The pure matcher, exported for tests." },
    ],
    examples: [
      { call: 'matchesShortcut("mod+k", cmdK, true)', result: "true" },
      { call: 'matchesShortcut("mod+k", ctrlK, true)', result: "false" },
      { call: 'matchesShortcut("mod+k", ctrlK, false)', result: "true" },
      { call: 'matchesShortcut("k", cmdK, true)', result: "false" },
      { call: 'matchesShortcut("mod+z", ruKeyZ, true)', result: "true" },
    ],
    usage: `useKeyboardShortcut("mod+k", () => setPaletteOpen(true))
useKeyboardShortcut("/", focusSearch)   // still typable in an input
useKeyboardShortcut(["Escape", "mod+."], close)`,
    fixes: [
      "Refuses to fire while the user is typing, which is what makes a bare / bound to focus-search impossible to type anywhere on the page. Checkboxes and radios still count as typable-safe.",
      "mod resolves to one real modifier and requires the other to be up, so mod+k never also fires for ctrl+cmd+k.",
      "Falls back to event.code, so mod+z still matches on a layout where that physical key reports a different character.",
      "Ignores keystrokes that complete an IME composition. Those are part of a word, not a command.",
      "A key that already needs shift to type, like ?, does not also require shift to be named in the combo.",
    ],
  },
  {
    slug: "use-event-listener",
    registryName: "use-event-listener",
    title: "useEventListener",
    kind: "hook",
    tested: true,
    tagline: "One listener for the life of the component, not one per render",
    why: "Passing an inline arrow function \u2014 which every call site does \u2014 makes the handler a new value on every render. Put it in the dependency array and the listener is detached and reattached dozens of times a second; leave it out and it fires forever with the props it captured on the first render. The handler lives in a ref here, so neither happens.",
    exports: [
      { name: "useEventListener", signature: "(type, handler, target?, options?) => void", note: "Overloaded, so the event argument is typed from the name you pass." },
      { name: "listenerOptions", signature: "(options?) => AddEventListenerOptions", note: "Pure. Both add and remove are built from it." },
      { name: "resolveTarget", signature: "(target) => EventTarget | null", note: "Pure. Unwraps a ref that is still null." },
    ],
    examples: [
      { call: 'listenerOptions({ capture: true })', result: '{"capture":true,"once":false}' },
      { call: 'resolveTarget({ current: null })', result: 'null' },
    ],
    usage: `// window is the default target
useEventListener("resize", () => setW(window.innerWidth))

// a ref that is null on the first render is fine
const box = useRef<HTMLDivElement>(null)
useEventListener("pointerdown", (e) => {
  e.clientX // typed as PointerEvent, not Event
}, box)`,
    fixes: [
      "The handler is held in a ref, so an inline arrow does not re-subscribe on every render. Beyond the cost, a reattach re-arms a once listener and loses any event that fires in the gap between remove and add.",
      "removeEventListener only matches a listener whose capture flag is identical to the one used to add it. Both calls are built from the same listenerOptions function, so they cannot drift apart and leak.",
      "passive is left unset unless you ask for it. An explicit passive: false on wheel or touchstart silently opts the page out of the browser\u2019s scroll optimisation \u2014 not the same as saying nothing.",
      "The target is resolved inside the effect, so a ref passed from a parent works. On the first render that ref is still null, which is when a naive hook gives up and attaches nothing.",
      "Overloaded by event name: \"keydown\" hands you a KeyboardEvent and \"pointerdown\" a PointerEvent, with no cast at the call site.",
      "Guarded for the server, so it can sit in a component that renders in both places without a typeof window check around it.",
    ],
  },
  {
    slug: "use-interval",
    registryName: "use-interval",
    title: "useInterval",
    kind: "hook",
    tested: true,
    tagline: "A cadence that survives re-renders, and knows when the tab was hidden",
    why: "setInterval in an effect is a choice between two bugs. Leave the callback out of the dependency array and it captures the first render\u2019s props forever. Put it in, and the interval is torn down and recreated on every render, so it fires late or not at all whenever renders outpace the delay. The callback belongs in a ref, which is neither.",
    exports: [
      { name: "useInterval", signature: "(callback, delay, options?) => { paused, pause, resume }", note: "delay null stops it; 0 is a real delay." },
      { name: "missedTicks", signature: "(elapsed, delay) => number", note: "Pure. How many ticks an absence covered." },
    ],
    examples: [
      { call: 'missedTicks(2500, 1000)', result: '2' },
      { call: 'missedTicks(5000, 0)', result: '0' },
    ],
    usage: `// delay null stops it; 0 is a real delay meaning "as fast as possible"
const { paused, pause, resume } = useInterval(() => poll(), live ? 5000 : null, {
  pauseWhenHidden: true,
  onCatchUp: (missed) => advanceClock(missed),
})`,
    fixes: [
      "The callback is held in a ref, so the timer is created once per delay and still calls the latest function. That is the whole bug, and it is why the naive version logs the same stale count forever.",
      "pauseWhenHidden stops the timer while the tab is in the background. Browsers clamp background intervals to roughly one second, so a 100ms poll silently becomes a 1s one and nothing tells you.",
      "onCatchUp reports how many ticks the absence covered, so a clock jumps to the right time on return instead of crawling there one tick at a time.",
      "null means stopped and 0 means a real zero delay. Collapsing the two is why some hooks cannot express \"as fast as the browser allows\".",
      "Changing immediate does not restart a running interval, so toggling it cannot inject an extra tick.",
      "missedTicks is pure and exported, so the catch-up arithmetic is tested without timers or a document.",
    ],
  },
  {
    slug: "use-idle",
    registryName: "use-idle",
    title: "useIdle",
    kind: "hook",
    tested: true,
    tagline: "Knows you stopped without re-rendering while you move",
    why: "Auto-save, auto-lock, \u201cstill there?\u201d \u2014 all of them need to know when interaction stopped. The usual implementation listens for pointermove and calls setState on every one, re-rendering the subscribing component and everything under it continuously for as long as the mouse is moving. The cost lands on the component that was only asking a yes-or-no question.",
    exports: [
      { name: "useIdle", signature: "(timeout?, options?) => { idle, lastActive, reset }", note: "Default timeout 60s." },
      { name: "isIdle", signature: "(lastActivityAt, now, timeout) => boolean", note: "Pure. Testable without timers." },
    ],
    examples: [
      { call: 'isIdle(1000, 6000, 5000)', result: 'true' },
      { call: 'isIdle(1000, 1000, 0)', result: 'true' },
      { call: 'isIdle(2000, 1000, 500)', result: 'false' },
    ],
    usage: `const { idle, lastActive, reset } = useIdle(5 * 60_000, {
  idleWhenHidden: true,   // a backgrounded tab counts as away
})

useEffect(() => { if (idle) save() }, [idle])`,
    fixes: [
      "The activity timestamp lives in a ref and only the idle boolean is state, so a moving mouse costs one ref write instead of a render.",
      "The throttle guards the state update, not the timestamp. The timer is still pushed back on every event \u2014 throttling that too is how people go idle in the middle of an interaction.",
      "Listeners are passive and capture-phase, so they neither block scrolling nor miss an event that something downstream stops.",
      "A hidden tab can count as idle, which is usually what an auto-lock wants and never what a progress indicator does, so it is a prop rather than a decision baked in.",
      "isIdle is pure and exported, so the boundary is tested without fake timers \u2014 including that a zero timeout means already idle rather than never idle, which is the off-by-one that silently disables whatever you wired to it.",
      "A timestamp ahead of now reports active rather than wrapping into idle, because clocks move and a negative elapsed time should not log someone out.",
    ],
  },
  {
    slug: "use-controllable-state",
    registryName: "use-controllable-state",
    title: "useControllableState",
    kind: "hook",
    tested: true,
    tagline: "One value that works controlled or not, without drifting",
    why: "Every component taking both value and defaultValue needs this, and almost every hand-rolled version has the same three holes: it writes its internal copy even while the parent is in charge, so a controlled component flicks to the new value and snaps back; it does not accept an updater, so setOpen(o => !o) stores the function instead of calling it; and it fires onChange for a value that has not changed, which is how a parent ends up in a render loop.",
    exports: [
      { name: "useControllableState", signature: "({ value, defaultValue, onChange }) => [value, setValue]", note: "Setter identity is stable." },
      { name: "resolveChange", signature: "(next, current, controlled) => { value, writeInternal, notify }", note: "Pure. The whole contract." },
      { name: "isControlled", signature: "(value) => boolean", note: "Only undefined means uncontrolled." },
    ],
    examples: [
      { call: 'isControlled(null)', result: 'true' },
      { call: 'isControlled(undefined)', result: 'false' },
      { call: 'resolveChange(5, 5, false).notify', result: 'false' },
      { call: 'resolveChange(9, 5, true).writeInternal', result: 'false' },
    ],
    usage: `const [open, setOpen] = useControllableState({
  value: props.open,              // present => controlled
  defaultValue: false,
  onChange: props.onOpenChange,
})

setOpen((o) => !o)                // updaters work`,
    fixes: [
      "While controlled, the internal copy is never written. The parent is still notified \u2014 otherwise nothing could ever change \u2014 but the component does not move until the parent says so. Writing both is what makes a controlled component flicker.",
      "Updater functions resolve against the CURRENT value, read through a ref, so they are correct even inside a callback created several renders ago.",
      "Setting the value it already has does nothing at all: no state write, no onChange. That no-op is the usual cause of an infinite render loop in a controlled parent.",
      "Equality uses Object.is, so NaN to NaN is correctly a no-op \u2014 with === it is a change, and onChange fires forever.",
      "null counts as controlled; only undefined means uncontrolled. Treating null as absent is why a cleared select silently reverts to its own state.",
      "The returned setter has a stable identity, so passing it down does not defeat the memoisation of everything below it.",
      "The controlled flag is read through a ref too, so a component that becomes controlled after mount stops writing its own state from that render on.",
      "The decision is a pure exported function that the hook itself calls, so the tests check the code that actually ships rather than a second copy of the rules.",
    ],
  },
  {
    slug: "use-async",
    registryName: "use-async",
    title: "useAsync",
    kind: "hook",
    tested: true,
    tagline: "Aborts the old request and refuses its answer if it lands anyway",
    why: "The data-fetching hook everyone writes twice. It needs to abort superseded requests, survive unmounting mid-flight, and \u2014 the part almost always missing \u2014 ignore a stale response that arrives after a newer one.",
    exports: [
      { name: "useAsync", signature: "(fn, options?) => { data, error, status, isPending, run, cancel, reset }", note: "fn receives an AbortSignal first." },
    ],
    examples: [],
    usage: `const { data, isPending, run } = useAsync(
  (signal, q) => fetch(\`/api/search?q=\${q}\`, { signal }).then((r) => r.json()),
  { keepPreviousData: true },
)

<input onChange={(e) => run(e.target.value)} />`,
    fixes: [
      "Each run aborts the previous one AND supersedes it. Aborting alone is not enough: a request already past the network still resolves, so the sequence check is what actually prevents the stale answer.",
      "An abort is not reported as an error. It is the hook\u2019s own doing, and surfacing it makes every keystroke look like a failure.",
      "Nothing is written after unmount. A resolution arriving for a component that is gone is normal, so it is dropped rather than warned about.",
      "The async function receives an AbortSignal as its first argument, so the request is actually cancelled rather than merely ignored.",
      "The state machine is a pure exported reducer with its own tests, so the race is verified without timers, a network, or a component.",
    ],
  },
]

/** Everything on the shelf, functions first. */
export const SHELF: UtilEntry[] = [...UTILS, ...HOOKS]

export const utilCommand = (u: UtilEntry) =>
  `npx shadcn@latest add ${GITHUB}/${u.registryName}`

export const utilBySlug = (slug: string) => SHELF.find((u) => u.slug === slug)
