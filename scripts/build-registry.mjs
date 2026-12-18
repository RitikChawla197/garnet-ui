/**
 * Builds the distributable registry from registry.json.
 *
 * For every item it emits public/r/<name>.json (and a mirror under
 * site/public/r/) with each source file's contents inlined, which is what
 * `npx shadcn add <url>` actually reads. Run it after changing any component
 * source, otherwise consumers keep installing the previous version.
 *
 *   node scripts/build-registry.mjs
 */
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises"
import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const OUT_DIRS = [path.join(root, "public", "r"), path.join(root, "site", "public", "r")]

const readJson = async (p) => JSON.parse(await readFile(p, "utf8"))
const writeJson = (p, data) => writeFile(p, JSON.stringify(data, null, 2) + "\n", "utf8")

const registry = await readJson(path.join(root, "registry.json"))

for (const dir of OUT_DIRS) await mkdir(dir, { recursive: true })

const built = new Set()
const problems = []

for (const item of registry.items) {
  const files = []
  for (const file of item.files) {
    const abs = path.join(root, file.path)
    if (!existsSync(abs)) {
      problems.push(`${item.name}: missing source file ${file.path}`)
      continue
    }
    files.push({
      path: file.path,
      content: await readFile(abs, "utf8"),
      type: file.type,
      target: file.target,
    })
  }

  // Key order mirrors what shadcn's own build emits.
  const out = { $schema: "https://ui.shadcn.com/schema/registry-item.json", name: item.name }
  if (item.type) out.type = item.type
  out.title = item.title
  out.description = item.description
  if (item.dependencies?.length) out.dependencies = item.dependencies
  if (item.registryDependencies?.length) out.registryDependencies = item.registryDependencies
  out.files = files

  for (const dir of OUT_DIRS) await writeJson(path.join(dir, `${item.name}.json`), out)
  built.add(`${item.name}.json`)
}

// The index the CLI resolves names against.
for (const dir of OUT_DIRS) await writeJson(path.join(dir, "registry.json"), registry)
built.add("registry.json")

// Drop any stale item files left behind by renames.
let removed = 0
for (const dir of OUT_DIRS) {
  for (const f of await readdir(dir)) {
    if (f.endsWith(".json") && !built.has(f)) {
      await rm(path.join(dir, f))
      removed++
    }
  }
}

console.log(`built ${registry.items.length} items -> ${OUT_DIRS.length} output dirs`)
if (removed) console.log(`removed ${removed} stale file(s)`)
if (problems.length) {
  console.error("\nproblems:")
  for (const p of problems) console.error("  " + p)
  process.exit(1)
}
