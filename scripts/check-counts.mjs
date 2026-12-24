/**
 * Fails if the numbers written in README.md disagree with the source.
 *
 *   node scripts/check-counts.mjs
 *
 * The README's shelf table was wrong within a day of being written, which
 * is what hand-maintained counts do. This does not fix them - it just
 * refuses to let them drift quietly.
 */
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const read = (p) => readFile(path.join(root, p), "utf8")

const slugCount = (src) => (src.match(/^ {4}slug: "/gm) ?? []).length

const [catalogue, blocks, charts, utils, templates, illustrations, backgrounds, readme, registry] =
  await Promise.all([
    read("site/content/catalogue.ts"),
    read("site/content/blocks.ts"),
    read("site/content/charts.ts"),
    read("site/content/utils.ts"),
    read("site/content/templates.ts"),
    read("site/content/illustrations.ts"),
    read("site/content/backgrounds.ts"),
    read("README.md"),
    read("registry.json").then(JSON.parse),
  ])

const hooksFrom = utils.slice(utils.indexOf("export const HOOKS"))
const counts = {
  components: slugCount(catalogue),
  blocks: slugCount(blocks),
  templates: slugCount(templates),
  charts: slugCount(charts),
  utils: slugCount(utils),
  hooks: slugCount(hooksFrom),
  illustrations: (illustrations.match(/\{\s*id: "/g) ?? []).length,
  backgrounds: slugCount(backgrounds),
  total: registry.items.length,
  tested: registry.items.filter((i) => i.files.some((f) => f.target.includes("__tests__"))).length,
}
counts.functions = counts.utils - counts.hooks

/* Each claim is a regex with one capture: the number the README states. */
const claims = [
  ["registry total", /\*\*(\d+) registry items\*\*/, counts.total],
  ["components row", /\/components\) \| (\d+) \|/, counts.components],
  ["blocks row", /\/blocks\) \| (\d+) \|/, counts.blocks],
  ["templates row", /\/templates\) \| (\d+) \|/, counts.templates],
  ["charts row", /\/charts\) \| (\d+) \|/, counts.charts],
  ["utils row", /\/utils\) \| (\d+) \|/, counts.utils],
  ["utils functions", /\| (\d+) functions and \d+ hooks/, counts.functions],
  ["utils hooks", /\| \d+ functions and (\d+) hooks/, counts.hooks],
  ["illustrations row", /\/illustrations\) \| (\d+) \|/, counts.illustrations],
  ["backgrounds row", /\/backgrounds\) \| (\d+) \|/, counts.backgrounds],
  ["tested count", /\*\*(\d+) of them come with a test file\*\*/, counts.tested],
]

const problems = []
for (const [name, re, actual] of claims) {
  const m = readme.match(re)
  if (!m) {
    problems.push(`${name}: no claim found in README (pattern ${re})`)
    continue
  }
  if (Number(m[1]) !== actual) problems.push(`${name}: README says ${m[1]}, source says ${actual}`)
}

if (problems.length) {
  console.error("README counts are out of date:\n")
  for (const p of problems) console.error("  " + p)
  console.error("\nUpdate README.md to match.")
  process.exit(1)
}
console.log(`README counts agree with the source (${counts.total} items, ${counts.tested} tested).`)
