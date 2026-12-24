import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GarnetFooter } from "@/components/GarnetFooter"
import { IllustrationStage } from "@/components/IllustrationStage"
import { InstallCommand } from "@/components/InstallCommand"
import {
  ILLUSTRATIONS,
  illustrationBySlug,
  illustrationCommand,
} from "@/content/illustrations"

type Params = { slug: string; scene: string }

export function generateStaticParams() {
  return ILLUSTRATIONS.flatMap((set) =>
    set.scenes.map((scene) => ({ slug: set.slug, scene: scene.id })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { slug, scene } = await params
  const set = illustrationBySlug(slug)
  const found = set?.scenes.find((s) => s.id === scene)
  if (!set || !found) return { title: "Not found — Garnet UI" }
  return {
    title: `${found.title} — ${set.title} — Garnet UI`,
    description: found.blurb,
  }
}

/* Shell stays synchronous; params are read behind the boundary. Same reason
   as the set page: reading them here would block the instant shell. */
export default function IllustrationScenePage({
  params,
}: {
  params: Promise<Params>
}) {
  return (
    <Suspense fallback={<SceneSkeleton />}>
      <SceneContent params={params} />
    </Suspense>
  )
}

async function SceneContent({ params }: { params: Promise<Params> }) {
  const { slug, scene } = await params
  return <SceneDoc slug={slug} sceneId={scene} />
}

function SceneDoc({ slug, sceneId }: { slug: string; sceneId: string }) {
  const set = illustrationBySlug(slug)
  if (!set) notFound()

  const index = set.scenes.findIndex((s) => s.id === sceneId)
  if (index === -1) notFound()

  const scene = set.scenes[index]
  const prev = set.scenes[index - 1]
  const next = set.scenes[index + 1]

  const usage = `import { ${set.component} } from "@/components/ui/${set.registryName}"

<${set.component} scene="${scene.id}" play="inView" size={160} />`

  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <p className="gx-label" style={{ marginBottom: 10 }}>
                  <Link href="/illustrations" className="ill-crumb">
                    Illustrations
                  </Link>
                  {" / "}
                  <Link href={`/illustrations/${set.slug}`} className="ill-crumb">
                    {set.title}
                  </Link>
                  {" / "}
                  {scene.title}
                </p>
                <h1 className="gx-sec__title">{scene.title}</h1>
              </div>
              <p className="gx-sec__aside">{scene.blurb}</p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <IllustrationStage setSlug={set.slug} sceneId={scene.id} size={240} />

          <p className="ill-doc__note" style={{ marginTop: 30 }}>
            {set.motion}
          </p>

          <h2 className="gx-label" style={{ marginBottom: 10 }}>
            Install
          </h2>
          <InstallCommand command={illustrationCommand(set)} variant="inline" />

          <h2 className="gx-label" style={{ margin: "26px 0 10px" }}>
            Usage
          </h2>
          <pre className="ill-doc__cmd">
            <code>{usage}</code>
          </pre>

          <nav className="ill-nav" aria-label="Other scenes in this set">
            {prev ? (
              <Link href={`/illustrations/${set.slug}/${prev.id}`}>
                <span>Previous</span>
                {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/illustrations/${set.slug}/${next.id}`}
                style={{ textAlign: "right" }}
              >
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

function SceneSkeleton() {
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
        <div
          className="doc__skel-bar"
          style={{ height: 360, borderRadius: 18, marginTop: 34 }}
        />
      </div>
    </main>
  )
}
