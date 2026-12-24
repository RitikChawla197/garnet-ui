import type { Metadata } from "next"
import Link from "next/link"
import { GarnetFooter } from "@/components/GarnetFooter"
import { UTILS, HOOKS, type UtilEntry } from "@/content/utils"

export const metadata: Metadata = {
  title: "Utils — Garnet UI",
  description:
    "The pure functions and hooks the components were hiding. Each one ships its worked examples as documentation.",
}

function Shelf({ items }: { items: UtilEntry[] }) {
  return (
    <div className="utl-gal">
      {items.map((u) => (
        <article key={u.slug} className="utl-card">
          <h3>
            <Link href={`/utils/${u.slug}`} className="utl-card__overlay">
              {u.title}
            </Link>
          </h3>
          <p className="utl-card__tag">{u.tagline}</p>
          <ul className="utl-card__exports">
            {u.exports.map((e) => (
              <li key={e.name}>
                <code>{e.name}</code>
                <span>{e.signature}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}

export default function UtilsIndex() {
  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <h1 className="gx-sec__title">
                  The code the components <b>were hiding.</b>
                </h1>
              </div>
              <p className="gx-sec__aside">
                Wanting the duration parser should not mean installing a
                Duration Input. These are also the only things here that can
                be properly tested — so most of them ship a test file too,
                written against <code>node:test</code> so running it costs
                you no dependency at all.
              </p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <h2 className="utl-sec">
            Functions <span>{UTILS.length}</span>
          </h2>
          <Shelf items={UTILS} />

          <h2 className="utl-sec utl-sec--next">
            Hooks <span>{HOOKS.length}</span>
          </h2>
          <Shelf items={HOOKS} />
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}
