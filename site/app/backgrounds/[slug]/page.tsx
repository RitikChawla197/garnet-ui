import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GarnetFooter } from "@/components/GarnetFooter"
import { BackgroundCard } from "@/components/BackgroundCard"
import { InstallCommand } from "@/components/InstallCommand"
import {
  BACKGROUNDS,
  backgroundBySlug,
  backgroundCommand,
} from "@/content/backgrounds"

export function generateStaticParams() {
  return BACKGROUNDS.map((b) => ({ slug: b.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const bg = backgroundBySlug(slug)
  if (!bg) return { title: "Not found — Garnet UI" }
  return { title: `${bg.title} — Garnet UI backgrounds`, description: bg.tagline }
}

/* Shell stays synchronous; params are read behind the boundary, or the
   route cannot paint anything until the URL resolves. */
export default function BackgroundPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense fallback={<BackgroundSkeleton />}>
      <BackgroundContent params={params} />
    </Suspense>
  )
}

async function BackgroundContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <BackgroundDoc slug={slug} />
}

function BackgroundDoc({ slug }: { slug: string }) {
  const bg = backgroundBySlug(slug)
  if (!bg) notFound()

  const index = BACKGROUNDS.findIndex((b) => b.slug === bg.slug)
  const prev = BACKGROUNDS[index - 1]
  const next = BACKGROUNDS[index + 1]

  const usage = `import { ${bg.component} } from "@/components/ui/${bg.registryName}"

<${bg.component} variant="${bg.variant}" />

// Behind one section instead of the page:
// the section needs position: relative and overflow: hidden
<${bg.component} variant="${bg.variant}" anchor="absolute" intensity={0.6} />`

  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <p className="gx-label" style={{ marginBottom: 10 }}>
                  <Link href="/backgrounds" className="ill-crumb">
                    Backgrounds
                  </Link>
                  {" / "}
                  {bg.title}
                </p>
                <h1 className="gx-sec__title">{bg.title}</h1>
              </div>
              <p className="gx-sec__aside">{bg.why}</p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <BackgroundCard entry={bg} index={0} tall />

          <p className="ill-doc__note" style={{ marginTop: 26 }}>
            {bg.technique}
          </p>

          <h2 className="gx-label" style={{ marginBottom: 10 }}>
            Install
          </h2>
          <InstallCommand command={backgroundCommand(bg)} variant="inline" />

          <h2 className="gx-label" style={{ margin: "26px 0 10px" }}>
            Usage
          </h2>
          <pre className="ill-doc__cmd">
            <code>{usage}</code>
          </pre>

          <nav className="ill-nav" aria-label="Other backgrounds">
            {prev ? (
              <Link href={`/backgrounds/${prev.slug}`}>
                <span>Previous</span>
                {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/backgrounds/${next.slug}`} style={{ textAlign: "right" }}>
                <span>Next</span>
                {next.title}
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}

function BackgroundSkeleton() {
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
        <div className="doc__skel-bar" style={{ height: 380, borderRadius: 18, marginTop: 34 }} />
      </div>
    </main>
  )
}
