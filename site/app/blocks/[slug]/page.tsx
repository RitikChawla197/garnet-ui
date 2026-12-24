import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GarnetFooter } from "@/components/GarnetFooter"
import { BlockCard } from "@/components/BlockCard"
import { InstallCommand } from "@/components/InstallCommand"
import { BLOCKS, blockBySlug, blockCommand } from "@/content/blocks"

export function generateStaticParams() {
  return BLOCKS.map((b) => ({ slug: b.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const b = blockBySlug(slug)
  if (!b) return { title: "Not found — Garnet UI" }
  return { title: `${b.title} — Garnet UI blocks`, description: b.tagline }
}

/* Shell stays synchronous; params are read behind the boundary. */
export default function BlockPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<BlockSkeleton />}>
      <BlockContent params={params} />
    </Suspense>
  )
}

async function BlockContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <BlockDoc slug={slug} />
}

function BlockDoc({ slug }: { slug: string }) {
  const b = blockBySlug(slug)
  if (!b) notFound()

  const usage = `import { ${b.component} } from "@/components/ui/${b.registryName}"

<${b.component} onChoose={(tier, billing) => checkout(tier, billing)} />`

  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <p className="gx-label" style={{ marginBottom: 10 }}>
                  <Link href="/blocks" className="ill-crumb">Blocks</Link>
                  {" / "}
                  {b.title}
                </p>
                <h1 className="gx-sec__title">{b.title}</h1>
              </div>
              <p className="gx-sec__aside">{b.why}</p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <BlockCard entry={b} index={0} full />

          <h2 className="gx-label" style={{ margin: "34px 0 12px" }}>
            What this fixes
          </h2>
          <ul className="blk-fixes">
            {b.fixes.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>

          <h2 className="gx-label" style={{ margin: "30px 0 10px" }}>Install</h2>
          <InstallCommand command={blockCommand(b)} variant="inline" />

          <h2 className="gx-label" style={{ margin: "26px 0 10px" }}>Usage</h2>
          <pre className="ill-doc__cmd"><code>{usage}</code></pre>
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}

function BlockSkeleton() {
  return (
    <main className="catalog">
      <header className="gx-page__head">
        <div className="gx-wrap">
          <div className="doc__skel-bar doc__skel-crumb" />
          <div className="doc__skel-bar doc__skel-title" />
          <div className="doc__skel-bar doc__skel-tag" />
        </div>
      </header>
      <div className="gx-wrap">
        <div className="doc__skel-bar" style={{ height: 460, borderRadius: 18, marginTop: 34 }} />
      </div>
    </main>
  )
}
