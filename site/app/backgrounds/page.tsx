import type { Metadata } from "next"
import { GarnetFooter } from "@/components/GarnetFooter"
import { BackgroundCard } from "@/components/BackgroundCard"
import { BACKGROUNDS } from "@/content/backgrounds"

export const metadata: Metadata = {
  title: "Backgrounds — Garnet UI",
  description:
    "Full-page animated backgrounds built from layered gradients, not canvases. Install one with the shadcn CLI and own every file.",
}

export default function BackgroundsIndex() {
  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <h1 className="gx-sec__title">
                  The surface <b>everything sits on.</b>
                </h1>
              </div>
              <p className="gx-sec__aside">
                A background covers every pixel and sits under every other
                element, so it is the worst place on a page for an animation
                loop. These are layered gradients moved by transform alone —
                no canvas, no shader, no blur filter.
              </p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <div className="bg-gal">
            {BACKGROUNDS.map((b, i) => (
              <BackgroundCard
                key={b.slug}
                entry={b}
                index={i}
                href={`/backgrounds/${b.slug}`}
              />
            ))}
          </div>
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}
