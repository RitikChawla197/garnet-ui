#!/usr/bin/env node
/**
 * Runs every documented example on the utils shelf and compares what it
 * actually returns with the result printed next to it.
 *
 * Written after a shipped ordinal() turned out to produce "2th" for
 * French while its own doc comment promised the right suffix. A claim in
 * prose cannot be checked; a claim with a call and a result can be.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const site = path.join(root, "site")
const src = fs.readFileSync(path.join(site, "content", "utils.ts"), "utf8")

const examples = [...src.matchAll(/\{\s*call:\s*'([^']*)'\s*,\s*result:\s*'([^']*)'\s*\}/g)]
  .map((m) => ({ call: m[1], expected: m[2] }))

/* Every export on the shelf, so an example can call anything documented.
   Hooks are included for their pure cores - missedTicks, resolveChange
   and the like - which are the parts worth documenting with a result. */
const scope = {}
const unloadable = []
for (const dir of ["lib", "hooks"]) {
  const here = path.join(site, dir)
  for (const f of fs.readdirSync(here).filter((f) => f.endsWith(".ts") && !f.startsWith("__"))) {
    try {
      const mod = await import(path.join(here, f))
      for (const [k, v] of Object.entries(mod)) if (!(k in scope)) scope[k] = v
    } catch (err) {
      /* Tracked, not shouted about. These modules use the "@/" path
         alias, which Node cannot resolve and the bundler can. It only
         matters if an example needs one of their exports - which is
         checked at the end, so a real gap is still reported. */
      unloadable.push(`${dir}/${f}`)
    }
  }
}

/**
 * The docs print results the way you would type them.
 *
 * undefined has to be spelled out: JSON.stringify(undefined) is the
 * value undefined, not a string, and letting that through crashed the
 * whole run on the first example that documented it.
 */
const show = (v) => {
  if (v === undefined) return "undefined"
  const out = JSON.stringify(v)
  return out === undefined ? String(v) : out
}

const norm = (s) => s.replace(/\s*,\s*/g, ",").trim()

const names = Object.keys(scope)
const fn = new Function(...names, "call", "return eval(call)")

let pass = 0
const failures = []
const skipped = []

for (const { call, expected } of examples) {
  /* An example written against local fixtures - plForms, jan31 - cannot
     be run here. Reported, never silently dropped: a skipped check that
     looks like a passing one is how this kind of script lies. */
  /* Strip string literals and object KEYS before looking for free
     identifiers. Scanning the raw text finds words inside "Zurich Cafe"
     and reports them as missing variables - which silently skipped most
     of this file's examples and made the pass meaningless. */
  const withoutStrings = call.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""')
  const withoutKeys = withoutStrings.replace(/[A-Za-z_$][\w$]*\s*:/g, "")
  /* Member access and arrow parameters are not free identifiers. Without
     this, `xs.map((b) => b.end)` reports map, b and end as missing
     variables and the example is silently skipped - which reads as a
     pass. */
  const withoutMembers = withoutKeys.replace(/\.\s*[A-Za-z_$][\w$]*/g, "")
  const params = new Set()
  for (const m of withoutMembers.matchAll(/\(?\s*([A-Za-z_$][\w$]*)\s*\)?\s*=>/g)) params.add(m[1])
  const idents = [...withoutMembers.matchAll(/\b([A-Za-z_$][\w$]*)\b/g)]
    .map((m) => m[1])
    .filter((i) => !params.has(i))
  const BUILTIN = ["true", "false", "null", "undefined", "sort", "Math", "Date",
    "JSON", "Number", "String", "Array", "Object", "Intl"]
  const unknown = idents.filter((i) => !(i in scope) && !BUILTIN.includes(i))
  if (unknown.length) {
    skipped.push({ call, because: `needs ${[...new Set(unknown)].join(", ")}` })
    continue
  }
  let actual
  try {
    actual = fn(...names.map((n) => scope[n]), call)
  } catch (err) {
    failures.push({ call, expected, actual: `threw ${err.message}` })
    continue
  }
  if (norm(show(actual)) === norm(expected)) pass += 1
  else failures.push({ call, expected, actual: show(actual) })
}

console.log(`documented examples: ${examples.length}`)
console.log(`  ran      ${pass + failures.length}`)
console.log(`  passed   ${pass}`)
console.log(`  failed   ${failures.length}`)
console.log(`  skipped  ${skipped.length} (needs fixtures the doc defines in prose)`)
for (const s of skipped) console.log(`     - ${s.call}  [${s.because}]`)
if (unloadable.length) {
  /* Stated, not speculated about. Whether a skip was caused by this
     cannot be known without the module's exports, and guessing in the
     output is how a note becomes noise people learn to ignore. */
  console.log(
    `  note     ${unloadable.length} module(s) use the @/ alias and do not load in plain Node: ${unloadable.join(", ")}`,
  )
}
if (failures.length) {
  console.log("\nTHE DOCS DISAGREE WITH THE CODE:")
  for (const f of failures) {
    console.log(`  ${f.call}`)
    console.log(`    documented: ${f.expected}`)
    console.log(`    actual:     ${f.actual}`)
  }
  process.exit(1)
}
console.log("\nevery runnable example matches its documented result")
