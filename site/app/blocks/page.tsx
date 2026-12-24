import type { Metadata } from "next"
import { GarnetFooter } from "@/components/GarnetFooter"
import { BlockCard } from "@/components/BlockCard"
import { BLOCKS } from "@/content/blocks"

export const metadata: Metadata = {
  title: "Blocks — Garnet UI",
  description:
    "Whole sections assembled from Garnet components — pricing, heroes, sign-in. Install one with the shadcn CLI and own every file.",
}

export default function BlocksIndex() {
  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <h1 className="gx-sec__title">
                  The part you <b>actually paste.</b>
                </h1>
              </div>
              <p className="gx-sec__aside">
                Nobody building a page wants a button or a whole template —
                they want the section. That gap is where every UI library puts
                its paywall. These are free, and every file is yours.
              </p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <div className="blk-gal">
            {BLOCKS.map((b, i) => (
              <BlockCard key={b.slug} entry={b} index={i} href={`/blocks/${b.slug}`} />
            ))}
          </div>
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}
