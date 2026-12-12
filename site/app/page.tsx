import Link from "next/link"
import { GarnetLogo } from "@/components/GarnetLogo"
import { HeroShowcase } from "@/components/HeroShowcase"
import { HomeBento } from "@/components/HomeBento"
import { SiteFooter } from "@/components/SiteFooter"
import { Reveal } from "@/components/Motion"
import { ENTRIES } from "@/content/catalogue"

const WHY_CARDS = [
  {
    num: "01",
    title: "It's a registry, not a package",
    body: (
      <>
        A <code>registry.json</code> at the repo root is the whole distribution system. The CLI copies
        files into your project and pins to a commit, so installs are reproducible.
      </>
    ),
  },
  {
    num: "02",
    title: "You own the file",
    body: (
      <>
        No version to upgrade, no breaking change to chase. Restyle anything — every colour is a CSS
        variable on the component&apos;s own root class.
      </>
    ),
  },
  {
    num: "03",
    title: "Works anywhere React does",
    body: (
      <>
        No Radix, no Base UI, no React Aria — just React and <code>motion</code>. Drops into a shadcn
        project on any primitives library, or a plain Vite app with no setup at all.
      </>
    ),
  },
  {
    num: "04",
    title: "Motion that behaves",
    body: (
      <>
        Every component honours <code>prefers-reduced-motion</code> and is fully keyboard operable.
        The animation is the point, but it&apos;s never the only way to use it.
      </>
    ),
  },
]

const STACK_ITEMS = [
  "Next.js 16",
  "React 19",
  "Tailwind CSS v4",
  "shadcn CLI",
  "Motion",
  "Vite",
]

export default function Home() {
  return (
    <>
      <main id="top" style={{ paddingBottom: 64 }}>
        <HeroShowcase />

        <Reveal>
          <section className="sec" id="components">
            <p className="sec__label">The catalogue</p>
            <h2>{ENTRIES.length} components built for AI interfaces.</h2>
            <p className="sec__intro">
              One file each. Add any of them with the shadcn CLI, using whichever package manager you like.
              Every preview below is live and interactive.
            </p>

            <HomeBento />

            <Link href="/components" className="bento__cta">
              <div className="bento__cta-text">
                <span className="bento__cta-eyebrow">Full Registry</span>
                <strong>View all {ENTRIES.length} components</strong>
              </div>
              <span className="bento__cta-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </span>
              <GarnetLogo className="bento__cta-mark" variant="mono" size={200} aria-hidden />
            </Link>
          </section>
        </Reveal>

        <Reveal>
          <section className="sec" id="why">
            <p className="sec__label">Why it drops into anything</p>
            <h2>No package. No provider. No primitives.</h2>
            <div className="why">
              {WHY_CARDS.map((card) => (
                <div className="why__card" key={card.num}>
                  <span className="why__num">{card.num}</span>
                  <h4>{card.title}</h4>
                  <p>{card.body}</p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="sec" aria-label="Supported stack">
            <div className="stack">
              <span className="stack__label">Drops cleanly into</span>
              <div className="stack__list">
                {STACK_ITEMS.map((item) => (
                  <span className="stack__item" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </Reveal>
      </main>
      <SiteFooter />
    </>
  )
}
