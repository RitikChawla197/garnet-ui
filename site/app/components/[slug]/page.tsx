import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { PreviewCanvas } from "@/components/PreviewCanvas"
import { PackageTabs } from "@/components/PackageTabs"
import { CodeBlock } from "@/components/CodeBlock"
import { DocInspector, type TocSection } from "@/components/DocInspector"
import { TokenChips } from "@/components/TokenChips"
import { extractCssTokens } from "@/lib/highlight"
import { tsxToJsx } from "@/lib/tsx-to-jsx"
import { ENTRIES, GITHUB, bySlug } from "@/content/catalogue"

const SECTIONS: TocSection[] = [
  { id: "preview", label: "Preview & Source" },
  { id: "overview", label: "Overview" },
  { id: "installation", label: "Installation" },
  { id: "usage", label: "Usage" },
  { id: "props", label: "Props" },
  { id: "theming", label: "Theming" },
]

async function readComponentFile(filename: string) {
  "use cache"
  try {
    return await readFile(join(process.cwd(), "components", "ui", filename), "utf8")
  } catch {
    return undefined
  }
}

export function generateStaticParams() {
  return ENTRIES.map((e) => ({ slug: e.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const entry = bySlug(slug)
  if (!entry) return {}
  return {
    title: `${entry.title} — Garnet UI`,
    description: entry.tagline,
  }
}

export default function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="doc__grid" aria-hidden="true" />}>
      <ComponentContent params={params} />
    </Suspense>
  )
}

async function ComponentContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const entry = bySlug(slug)
  if (!entry) notFound()

  const item = `${GITHUB}/${entry.slug}`
  const index = ENTRIES.findIndex((e) => e.slug === entry.slug)
  const prev = ENTRIES[index - 1]
  const next = ENTRIES[index + 1]

  const [tsxSource, cssSource] = await Promise.all([
    readComponentFile(`${entry.slug}.tsx`),
    readComponentFile(`${entry.slug}.css`),
  ])
  const jsxSource = tsxSource ? tsxToJsx(tsxSource) : undefined
  const jsxUsage = tsxToJsx(entry.usage)

  const behaviorPoints = entry.interaction
    .split(/(?<=\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const cssTokens = extractCssTokens(cssSource)

  const markdownDoc = [
    `# ${entry.title} (Garnet UI)`,
    ``,
    entry.tagline,
    ``,
    `## Install`,
    `\`\`\`bash`,
    `npx shadcn@latest add ${item}`,
    `\`\`\``,
    ``,
    `## Usage`,
    `\`\`\`tsx`,
    entry.usage,
    `\`\`\``,
    ``,
    `## Props`,
    ...entry.props.map((p) => `- \`${p.name}\` (\`${p.type}\`${p.def ? `, default \`${p.def}\`` : ""}): ${p.desc}`),
  ].join("\n")

  return (
    <div className="doc__grid">
      <article className="doc">
        <header className="doc__head">
          <div className="doc__crumb-row">
            <nav className="doc__crumb" aria-label="Breadcrumb">
              <Link href="/components">Components</Link>
              <span aria-hidden="true">/</span>
              <span>{entry.category}</span>
            </nav>
          </div>
          <h1>{entry.title}</h1>
          <p className="doc__tagline">{entry.tagline}</p>
        </header>

        <section id="preview" className="doc__preview">
          <PreviewCanvas
            slug={entry.slug}
            command={`npx shadcn@latest add ${item}`}
            tsxSource={tsxSource}
            jsxSource={jsxSource}
            cssSource={cssSource}
          />
        </section>

        <section id="overview" className="doc__overview">
          <blockquote className="doc__quote">
            <span className="doc__label">Why this exists</span>
            <p>{entry.why}</p>
          </blockquote>

          <div className="doc__behavior">
            <div className="doc__card-head">
              <h2>Behavior &amp; Motion</h2>
              <span className="doc__motion-pill">Reduced-motion safe</span>
            </div>
            <ul className="doc__bullets">
              {behaviorPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="installation" className="doc__sec">
          <div className="doc__step-head">
            <span className="doc__step-num">01</span>
            <h2>Installation</h2>
          </div>
          <PackageTabs item={item} />
          <p className="doc__note">
            Dependencies: {entry.dependencies.map((d) => <code key={d}>{d}</code>)} — installed automatically by the CLI. Supports both TypeScript (<code>.tsx</code>) and JavaScript (<code>.jsx</code> via <code>&quot;tsx&quot;: false</code> in <code>components.json</code>).
          </p>
        </section>

        <section id="usage" className="doc__sec">
          <div className="doc__step-head">
            <span className="doc__step-num">02</span>
            <h2>Usage</h2>
          </div>
          <CodeBlock
            code={entry.usage}
            filename={`app/example-${entry.slug}.tsx`}
            jsxCode={jsxUsage}
            jsxFilename={`app/example-${entry.slug}.jsx`}
          />
        </section>

        <section id="props" className="doc__sec">
          <h2>
            Props <span className="doc__count">{entry.props.length}</span>
          </h2>
          <div className="props">
            <table>
              <thead>
                <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
              </thead>
              <tbody>
                {entry.props.map((p) => (
                  <tr key={p.name}>
                    <td><code className="props__name">{p.name}</code></td>
                    <td><code className="props__type">{p.type}</code></td>
                    <td>{p.def ? <code className="props__def">{p.def}</code> : <span className="props__none">—</span>}</td>
                    <td>{p.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="theming" className="doc__sec">
          <h2>
            Theming {cssTokens.length > 0 && <span className="doc__count">{cssTokens.length} tokens</span>}
          </h2>
          <p className="doc__prose">
            Every colour and token is declared on the component&apos;s own root class—override any variable in your
            own stylesheet without editing the installed file.
          </p>
          {cssTokens.length > 0 && <TokenChips tokens={cssTokens} />}
        </section>

        <nav className="doc__pager">
          {prev ? (
            <Link href={`/components/${prev.slug}`} className="doc__pagerlink">
              <span>Previous</span><strong>{prev.title}</strong>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={`/components/${next.slug}`} className="doc__pagerlink doc__pagerlink--next">
              <span>Next</span><strong>{next.title}</strong>
            </Link>
          ) : <span />}
        </nav>
      </article>

      <DocInspector
        slug={entry.slug}
        title={entry.title}
        category={entry.category}
        dependencies={entry.dependencies}
        item={item}
        githubUrl={`https://github.com/${GITHUB}`}
        markdownDoc={markdownDoc}
        sections={SECTIONS}
      />
    </div>
  )
}
