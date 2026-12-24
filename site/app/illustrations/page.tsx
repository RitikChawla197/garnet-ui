import type { Metadata } from "next"
import Link from "next/link"
import { GarnetFooter } from "@/components/GarnetFooter"
import { IllustrationCard } from "@/components/IllustrationCard"
import { ILLUSTRATIONS } from "@/content/illustrations"

export const metadata: Metadata = {
  title: "Illustrations — Garnet UI",
  description:
    "Animated SVG illustrations that take their colour from your accent. Install one with the shadcn CLI and own every file.",
}

export default function IllustrationsIndex() {
  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <h1 className="gx-sec__title">
                  Art that <b>follows your accent.</b>
                </h1>
              </div>
              <p className="gx-sec__aside">
                Animated SVG — not video, and not flat assets with the colours
                baked in. Every tone is derived from one accent variable, so a
                scene drawn for crimson renders in whatever your theme picked,
                and inverts for light mode on its own.
              </p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          {ILLUSTRATIONS.map((set) => (
            <section
              key={set.slug}
              className="ill-set"
            >
              <div className="ill-set__head">
                <div>
                  <h2 className="ill-set__title">
                    <Link href={`/illustrations/${set.slug}`}>{set.title}</Link>
                  </h2>
                  <p className="ill-set__tag">{set.tagline}</p>
                </div>
                <Link href={`/illustrations/${set.slug}`} className="ill-set__more">
                  {set.scenes.length} scenes &rarr;
                </Link>
              </div>

              <div className="ill-gal">
                {set.scenes.map((scene, i) => (
                  <IllustrationCard
                    key={scene.id}
                    setSlug={set.slug}
                    scene={scene}
                    index={i}
                    href={`/illustrations/${set.slug}/${scene.id}`}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}
