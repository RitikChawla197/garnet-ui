import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GarnetFooter } from "@/components/GarnetFooter"
import { IllustrationCard } from "@/components/IllustrationCard"
import { InstallCommand } from "@/components/InstallCommand"
import {
  ILLUSTRATIONS,
  illustrationBySlug,
  illustrationCommand,
} from "@/content/illustrations"

export function generateStaticParams() {
  return ILLUSTRATIONS.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const set = illustrationBySlug(slug)
  if (!set) return { title: "Not found — Garnet UI" }
  return {
    title: `${set.title} — Garnet UI illustrations`,
    description: set.tagline,
  }
}

/**
 * The page body stays synchronous and awaits nothing. Reading `params` at
 * this level is what Next 16 flags as blocking the instant shell: the route
 * cannot render anything at all until the URL resolves. Pushing the await
 * behind a Suspense boundary lets the shell paint immediately and the
 * slug-dependent part stream in behind a skeleton of the same shape.
 */
export default function IllustrationSetPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense fallback={<IllustrationSkeleton />}>
      <IllustrationSetContent params={params} />
    </Suspense>
  )
}

async function IllustrationSetContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <SetDoc slug={slug} />
}

function SetDoc({ slug }: { slug: string }) {
  const set = illustrationBySlug(slug)
  if (!set) notFound()

  const usage = `import { ${set.component} } from "@/components/ui/${set.registryName}"

<${set.component} scene="${set.scenes[0].id}" play="inView" size={140} />`

  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <p className="gx-label" style={{ marginBottom: 10 }}>
                  <Link
                    href="/illustrations"
                    style={{ color: "inherit", textDecoration: "none" }}
                  >
                    Illustrations
                  </Link>
                  {" / "}
                  {set.title}
                </p>
                <h1 className="gx-sec__title">{set.title}</h1>
              </div>
              <p className="gx-sec__aside">{set.why}</p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <InstallCommand command={illustrationCommand(set)} variant="inline" />

          <p className="ill-doc__note" style={{ marginTop: 26 }}>
            {set.motion}
          </p>

          <div className="ill-gal" style={{ marginBottom: 34 }}>
            {set.scenes.map((scene, i) => (
              <IllustrationCard
                key={scene.id}
                setSlug={set.slug}
                scene={scene}
                index={i}
                size={150}
                href={`/illustrations/${set.slug}/${scene.id}`}
              />
            ))}
          </div>

          <h2 className="gx-label" style={{ marginBottom: 10 }}>
            Usage
          </h2>
          <pre className="ill-doc__cmd">
            <code>{usage}</code>
          </pre>
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}

/** Same shape as the real page, so the swap does not shift the layout. */
function IllustrationSkeleton() {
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
        <div className="ill-gal" style={{ marginTop: 34 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="doc__skel-bar"
              style={{ height: 248, borderRadius: 16 }}
            />
          ))}
        </div>
      </div>
    </main>
  )
}
