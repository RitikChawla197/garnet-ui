import Link from "next/link"
import { GarnetHero } from "@/components/GarnetHero"
import { GarnetIndex } from "@/components/GarnetIndex"
import { GarnetFooter } from "@/components/GarnetFooter"
import { MarqueeCta } from "@/components/ui/marquee-cta"
import { SpotlightCard } from "@/components/ui/spotlight-card"
import { DemoSlot } from "@/components/DemoSlot"
import { ENTRIES } from "@/content/catalogue"
import { TEMPLATES } from "@/content/templates"
import { BLOCKS } from "@/content/blocks"
import { CHARTS } from "@/content/charts"
import { SHELF } from "@/content/utils"
import { ILLUSTRATIONS } from "@/content/illustrations"
import { BACKGROUNDS } from "@/content/backgrounds"
import { SiteChrome } from "@/components/SiteChrome"

const SHELVES = [
  { href: "/blocks", name: "Blocks", count: BLOCKS.length, blurb: "The missing middle: a pricing table, a hero, a sign-in card." },
  { href: "/charts", name: "Charts", count: CHARTS.length, blurb: "Plain SVG, no charting dependency, readable without seeing." },
  { href: "/utils", name: "Utils", count: SHELF.length, blurb: "The pure code the components were hiding. Most ship tests." },
  { href: "/illustrations", name: "Illustrations", count: ILLUSTRATIONS.reduce((n: number, set) => n + set.scenes.length, 0), blurb: "Animated scenes for empty states and error pages." },
  { href: "/backgrounds", name: "Backgrounds", count: BACKGROUNDS.length, blurb: "Gradient and canvas backdrops that answer the pointer." },
]

const FEATURED = [
  "tool-call",
  "otp-input",
  "dock",
  "reasoning-stream",
  "border-beam",
  "agent-timeline",
]

const NOTES = [
  {
    no: "1",
    title: "A registry, not a package",
    body: (
      <>
        A <code>registry.json</code> at the repo root is the whole distribution
        system. The CLI copies files in and pins to a commit.
      </>
    ),
  },
  {
    no: "2",
    title: "You own the file",
    body: (
      <>
        No version to upgrade, no breaking change to chase. Every colour is a CSS
        variable on the component&apos;s own root class.
      </>
    ),
  },
  {
    no: "3",
    title: "Works anywhere React does",
    body: (
      <>
        No Radix, no Base UI, no React Aria — just React and <code>motion</code>.
        Drops into a shadcn project or a plain Vite app.
      </>
    ),
  },
  {
    no: "4",
    title: "Motion that behaves",
    body: (
      <>
        The animation is never the only way to use it — with motion reduced,
        every component still shows all of its content. Substantial motion sits
        behind <code>prefers-reduced-motion</code>.
      </>
    ),
  },
]

function HomeContent() {
  const featured = FEATURED.map((s) => ENTRIES.find((e) => e.slug === s)).filter(
    (e): e is NonNullable<typeof e> => Boolean(e),
  )

  return (
    <>
      <GarnetHero />

      <main id="top" className="gx-main">
        <section className="gx-sec" id="components">
          <div className="gx-wrap">
            <header className="gx-sec__head">
              <h2 className="gx-sec__title">
                Every one is <b>live</b> before you take it
              </h2>
              
            </header>

            <div className="gx-grid">
              {featured.map((e, i) => (
                <Link key={e.slug} href={`/components/${e.slug}`} className="gx-plate gx-cut">
                  <span className="gx-plate__stage card__stage dark">
                    <span className="gx-plate__fit">
                      <DemoSlot slug={e.slug} />
                    </span>
                  </span>
                  <span className="gx-plate__cap">
                    <span className="gx-plate__no">{String(i + 1).padStart(2, "0")}</span>
                    <span className="gx-plate__name">{e.title}</span>
                    <span className="gx-plate__go" aria-hidden="true">
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
                      </svg>
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <p style={{ textAlign: "center", marginTop: 30 }}>
              <Link href="/components" className="gx-btn gx-cut gx-cut--sm">
                All {ENTRIES.length} components
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 8h9.5M9 4.5 12.5 8 9 11.5" />
                </svg>
              </Link>
            </p>
          </div>
        </section>

        <section className="gx-sec" id="shelves">
          <div className="gx-wrap">
            <header className="gx-sec__head">
              <h2 className="gx-sec__title">
                And the parts nobody <b>gives away</b>
              </h2>
              <p className="gx-sec__aside">
                Page sections, charts, the pure code underneath. The things
                other libraries put behind a pro tier. There is no pro tier.
              </p>
            </header>

            <ul className="gx-shelves">
              {SHELVES.map((sh) => (
                <li key={sh.href}>
                  <Link href={sh.href} className="gx-shelf gx-cut">
                    <span className="gx-shelf__n">{sh.count}</span>
                    <span className="gx-shelf__name">{sh.name}</span>
                    <span className="gx-shelf__blurb">{sh.blurb}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="gx-sec" id="templates">
          <div className="gx-wrap">
            <header className="gx-sec__head">
              
              <h2 className="gx-sec__title">
                Or take a <b>whole page</b>
              </h2>
              <p className="gx-sec__aside">
                Assembled from the same catalogue. Nothing bespoke underneath — open
                any file and it is a component you already have.
              </p>
            </header>

            <GarnetIndex limit={5} />

            <p style={{ textAlign: "center", marginTop: 30 }}>
              <Link href="/templates" className="gx-btn gx-cut gx-cut--sm">
                All {TEMPLATES.length} templates
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 8h9.5M9 4.5 12.5 8 9 11.5" />
                </svg>
              </Link>
            </p>
          </div>
        </section>

        <section className="gx-sec" id="notes">
          <h2 className="gx-sr">No package. No provider. No primitives.</h2>
          <div className="gx-notes__marquee">
            <MarqueeCta
              label="No package. No provider. No primitives."
              href="/components"
              speed={34}
              repeat={4}
              size="clamp(38px, 8vw, 104px)"
            />
          </div>

          <div className="gx-wrap">
            <div className="gx-notes">
              {NOTES.map((n) => (
                <SpotlightCard
                  key={n.no}
                  maxTilt={5}
                  spotlightSize={240}
                  className="gx-note"
                >
                  <article className="gx-note__body">
                    <span className="gx-note__no">{n.no}</span>
                    <h3>{n.title}</h3>
                    <p>{n.body}</p>
                  </article>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </section>
      </main>

      <GarnetFooter />
    </>
  )
}

export default function Home() {
  return (
    <SiteChrome>
      <HomeContent />
    </SiteChrome>
  )
}
