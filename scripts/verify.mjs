#!/usr/bin/env node
/**
 * One command that runs every check and exits non-zero if any fail.
 *
 * Written because `tsc | head; echo $?` reports head's exit code, not
 * tsc's - so a broken typecheck read as a pass. Every step here is
 * spawned directly and its real status is kept.
 */
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import path from "node:path"

const site = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "site")
const npx = process.platform === "win32" ? "npx.cmd" : "npx"
const npm = process.platform === "win32" ? "npm.cmd" : "npm"

const STEPS = [
  ["app types", npx, ["tsc", "--noEmit"]],
  ["test types", npx, ["tsc", "-p", "tsconfig.test.json", "--noEmit"]],
  ["unit tests", npm, ["test"]],
  ["readme counts", npm, ["run", "check:counts"]],
  ["doc examples", npm, ["run", "check:examples"]],
  ["registry build", npm, ["run", "registry:build"]],
]

let failed = 0
const width = Math.max(...STEPS.map(([n]) => n.length))

for (const [name, cmd, args] of STEPS) {
  const started = Date.now()
  const r = spawnSync(cmd, args, { cwd: site, encoding: "utf8", shell: false })
  const secs = ((Date.now() - started) / 1000).toFixed(1)
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`

  /* status, not output. A step that prints nothing and exits 1 is still
     a failure, and one that warns loudly and exits 0 is still a pass. */
  if (r.status === 0) {
    const tests = out.match(/# pass (\d+)/)
    const items = out.match(/built (\d+) items/)
    const extra = tests ? ` (${tests[1]} passing)` : items ? ` (${items[1]} items)` : ""
    console.log(`  ${name.padEnd(width)}  ok    ${secs}s${extra}`)
  } else {
    failed += 1
    console.log(`  ${name.padEnd(width)}  FAIL  exit ${r.status ?? "signal"}`)
    for (const line of out.split("\n").filter(Boolean).slice(0, 8)) {
      console.log(`      ${line}`)
    }
  }
}

console.log("")
if (failed) {
  console.log(`${failed} of ${STEPS.length} checks failed`)
  process.exit(1)
}
console.log(`all ${STEPS.length} checks passed`)
