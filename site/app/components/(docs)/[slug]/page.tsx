import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { PreviewCanvas } from "@/components/PreviewCanvas"
import { PackageTabs } from "@/components/PackageTabs"
import { MotionIcon } from "@/components/BrandIcons"
import { LiquidTooltip } from "@/components/ui/liquid-tooltip"
import { CodeBlock } from "@/components/CodeBlock"
import { DocInspector, type TocSection } from "@/components/DocInspector"
import { DocPager } from "@/components/DocPager"
import { TokenChips } from "@/components/TokenChips"
import { extractCssTokens } from "@/lib/highlight"
import { tsxToJsx } from "@/lib/tsx-to-jsx"
import { ENTRIES, GITHUB, bySlug } from "@/content/catalogue"
import { DocSkeleton } from "@/components/DocSkeleton"

const SECTIONS: TocSection[] = [
  { id: "preview", label: "Preview & Source" },
  { id: "overview", label: "Overview" },
  { id: "installation", label: "Installation" },
  { id: "usage", label: "Usage" },
  { id: "props", label: "Props" },
  { id: "theming", label: "Theming" },
  { id: "license", label: "License & Usage" },
]

async function readComponentFile(filename: string) {
  try {
    return await readFile(join(process.cwd(), "components", "ui", filename), "utf8")
  } catch {
    return undefined
  }
}

export function generateStaticParams() {
  return ENTRIES.map((e) => ({ slug: e.slug }))
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://garnet-ui-lime.vercel.app"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const entry = bySlug(slug)
  if (!entry) return {}

  // `why` is a full paragraph; the tagline alone is too thin to earn a click
  // in a result listing. Trim to a sensible meta length rather than letting
  // search engines truncate mid-sentence.
  const tagline = entry.tagline.replace(/\s*[.．]\s*$/, "")
  const long = entry.why ? `${tagline}. ${entry.why}` : entry.tagline
  const description = long.length > 300 ? `${long.slice(0, 297).trimEnd()}…` : long
  const url = `${SITE_URL}/components/${entry.slug}`
  const title = `${entry.title} — React ${entry.category} component — Garnet UI`

  return {
    title,
    description,
    alternates: { canonical: `/components/${entry.slug}` },
    keywords: [
      entry.title,
      `react ${entry.title.toLowerCase()}`,
      `${entry.title.toLowerCase()} component`,
      "react component",
      "shadcn registry",
      "tailwind",
      "motion",
    ],
    openGraph: {
      type: "article",
      url,
      siteName: "Garnet UI",
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<DocSkeleton />}>
      <ComponentContent params={params} />
    </Suspense>
  )
}

async function ComponentContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <CachedComponentDoc slug={slug} />
}

async function CachedComponentDoc({ slug }: { slug: string }) {
  "use cache"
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

  /* Structured data. SoftwareSourceCode is the closest schema.org type for a
     distributable component, and BreadcrumbList mirrors the breadcrumb that
     is already drawn above the title — together they are what search engines
     use to build a rich result rather than a plain blue link. */
  const jsonLd = JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: entry.title,
      description: entry.tagline,
      url: `${SITE_URL}/components/${entry.slug}`,
      codeRepository: `https://github.com/${GITHUB}`,
      programmingLanguage: "TypeScript",
      runtimePlatform: "React",
      license: "https://opensource.org/licenses/MIT",
      isPartOf: { "@type": "SoftwareApplication", name: "Garnet UI",
        applicationCategory: "DeveloperApplication" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Components", item: `${SITE_URL}/components` },
        { "@type": "ListItem", position: 2, name: entry.category },
        { "@type": "ListItem", position: 3, name: entry.title,
          item: `${SITE_URL}/components/${entry.slug}` },
      ],
    },
  ])

  return (
    <div className="doc__grid">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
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
          <div className="doc__why">
            <span className="doc__why-label">Why this exists</span>
            <p className="doc__why-copy">{entry.why}</p>
          </div>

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
          <div className="doc__deps">
            <span className="doc__deps-label">Dependencies</span>
            <div className="dep-pills">
              {entry.dependencies.length > 0 ? (
                entry.dependencies.map((d) => (
                  <span key={d} className="dep-pill">
                    {d === "motion" ? <MotionIcon className="dep-pill__ico" /> : null}
                    <span>{d}</span>
                  </span>
                ))
              ) : (
                <span className="dep-pill dep-pill--zero">
                  <span>Zero dependencies</span>
                </span>
              )}
            </div>
          </div>
          <PackageTabs item={item} />
          <div className="doc__note-card">
            <div className="doc__note-main">
              <span className="doc__note-ico" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="8" cy="8" r="6.25" />
                  <path d="M8 7.2v3.6M8 4.8h.01" />
                </svg>
              </span>
              <span>
                {entry.dependencies.length > 0
                  ? "Peer dependencies install automatically via the CLI."
                  : "No third-party packages required — pure React & inline SVG."}
              </span>
            </div>
            <div className="doc__note-meta" aria-label="Supported file formats">
              <span className="doc__note-pill">.tsx</span>
              <span className="doc__note-pill">
                .jsx <span className="doc__note-dim">via &quot;tsx&quot;: false in components.json</span>
              </span>
            </div>
          </div>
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

        <section id="license" className="doc__sec">
          <h2>
            License &amp; Usage <span className="doc__count">MIT</span>
          </h2>
          <div className="doc__legal">
            <div className="doc__legal-card">
              <span className="doc__label">Ownership &amp; terms</span>
              <ul className="doc__bullets">
                <li>Free to copy, customise, and ship in personal or commercial products under the MIT License.</li>
                <li>Zero runtime package lock-in — you own the generated source and stylesheet in your repository.</li>
                <li>Attribution is optional in production apps, though linking back or starring is appreciated.</li>
                <li>Please do not republish the raw component collection verbatim as a competing standalone kit.</li>
              </ul>
            </div>
            <div className="doc__legal-card">
              <span className="doc__label">Source &amp; feedback</span>
              <p className="doc__prose">
                Spotted an edge case, accessibility issue, or animation tweak for <strong>{entry.title}</strong>?
                Inspect the source directly or open a quick report on GitHub.
              </p>
              <div className="doc__legal-links">
                <a
                  href={`https://github.com/${GITHUB}/blob/main/site/components/ui/${entry.slug}.tsx`}
                  target="_blank"
                  rel="noreferrer"
                  className="doc__legal-link"
                >
                  <span>Component source</span>
                  <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 9L9 3M4 3h5v5" />
                  </svg>
                </a>
                <a
                  href={`https://github.com/${GITHUB}/issues/new?title=${encodeURIComponent(`[${entry.slug}] `)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="doc__legal-link"
                >
                  <span>Report an issue</span>
                  <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 9L9 3M4 3h5v5" />
                  </svg>
                </a>
              </div>
            </div>
            {(entry.contributors && entry.contributors.length > 0) ||
            (entry.credits && entry.credits.length > 0) ? (
              <div className="doc__legal-card doc__credits">
                <h3>Credits &amp; inspiration</h3>
                {entry.credits && entry.credits.length > 0 ? (
                  <ul className="doc__credits-list">
                    {entry.credits.map((credit) =>
                      typeof credit === "string" ? (
                        <li key={credit}>{credit}</li>
                      ) : (
                        <li key={credit.href + credit.label}>
                          {credit.note ? `${credit.note} ` : "Inspired by "}
                          <a
                            href={credit.href}
                            target="_blank"
                            rel="noreferrer"
                            className="doc__credit-link"
                          >
                            <span>{credit.label}</span>
                            <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M3 9L9 3M4 3h5v5" />
                            </svg>
                          </a>
                        </li>
                      ),
                    )}
                  </ul>
                ) : null}
                {entry.contributors && entry.contributors.length > 0 ? (
                  <div className="doc__authors">
                    {entry.contributors.map((c) => (
                      <LiquidTooltip
                        key={c.github}
                        text={c.name}
                        shortcut={`@${c.github}`}
                        placement="top"
                      >
                        <a
                          href={`https://github.com/${c.github}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${c.name} (@${c.github}) on GitHub`}
                          className="doc__author-avatar-link"
                        >
                          <img
                            src={`https://github.com/${c.github}.png?size=96`}
                            alt={c.name}
                            width={42}
                            height={42}
                            loading="lazy"
                            decoding="async"
                            className="doc__author-avatar"
                          />
                        </a>
                      </LiquidTooltip>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>

        <DocPager
          prev={prev ? { slug: prev.slug, title: prev.title, category: prev.category } : undefined}
          next={next ? { slug: next.slug, title: next.title, category: next.category } : undefined}
        />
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
