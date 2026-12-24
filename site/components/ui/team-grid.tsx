"use client"

import * as React from "react"
import "./team-grid.css"

export interface TeamMember {
  name: string
  role: string
  bio?: string
  /** Optional portrait. Without one, initials are drawn instead. */
  image?: string
  links?: { label: string; href: string; icon?: "site" | "mail" | "git" }[]
}

export interface TeamGridProps {
  members?: TeamMember[]
  title?: string
  intro?: string
  className?: string
}

const TEAM: TeamMember[] = [
  { name: "Asha Verghese", role: "Design systems", bio: "Keeps the tokens honest and argues about optical sizing.", links: [{ label: "Site", href: "#", icon: "site" }, { label: "Email", href: "#", icon: "mail" }] },
  { name: "Tobias Lund", role: "Accessibility", bio: "Reads every component with the screen reader before it ships, which is why they ship late and correct.", links: [{ label: "Email", href: "#", icon: "mail" }] },
  { name: "Mira Okonkwo", role: "Motion", bio: "Thinks most interfaces animate too much and too slowly.", links: [{ label: "Repository", href: "#", icon: "git" }, { label: "Site", href: "#", icon: "site" }] },
  { name: "Daniel Roy", role: "Docs", bio: "Writes the paragraph that explains why, not the one that restates the prop name.", links: [{ label: "Repository", href: "#", icon: "git" }] },
]

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase()

/* A stable hue per person so the placeholder is not a grey box, derived
   from the name rather than random - random would differ between server
   and client and break hydration. */
const hueOf = (name: string) => {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360
  return h
}

const ICONS: Record<string, React.ReactNode> = {
  site: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.5 2.6 2.5 15.4 0 18m0-18c-2.5 2.6-2.5 15.4 0 18M3.6 9h16.8M3.6 15h16.8" />,
  mail: <path d="M3 6.5h18v11H3zM3 7l9 6 9-6" />,
  git: <path d="M9 19c-4 1.4-4-2.3-6-3m12 5v-3.6a3 3 0 0 0-.9-2.4c2.9-.3 6-1.4 6-6.4a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.3s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6.2 0C6.7 1.8 5.7 2.1 5.7 2.1a4.3 4.3 0 0 0-.1 3.3A4.7 4.7 0 0 0 4.3 8.6c0 5 3.1 6.1 6 6.4a3 3 0 0 0-.9 2.3V21" />,
}

export function TeamGrid({
  members = TEAM,
  title = "The people behind it",
  intro,
  className,
}: TeamGridProps) {
  return (
    <section className={["rg-tg", className].filter(Boolean).join(" ")}>
      <header className="rg-tg__head">
        <h2>{title}</h2>
        {intro ? <p>{intro}</p> : null}
      </header>

      <ul className="rg-tg__grid">
        {members.map((m) => (
          <li key={m.name} className="rg-tg__card">
            {/* The portrait slot carries aspect-ratio whether or not an
                image is set. Without it the card has no height until the
                image decodes, and everything below it jumps down the page
                as each one lands - the layout shift that team grids are
                routinely responsible for. */}
            <div className="rg-tg__shot" style={{ ["--rg-tg-h" as string]: hueOf(m.name) }}>
              {m.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.image} alt="" loading="lazy" decoding="async" />
              ) : (
                <span aria-hidden="true">{initials(m.name)}</span>
              )}
            </div>

            <div className="rg-tg__body">
              <h3>{m.name}</h3>
              <p className="rg-tg__role">{m.role}</p>
              {m.bio ? <p className="rg-tg__bio">{m.bio}</p> : null}
            </div>

            {m.links?.length ? (
              <ul className="rg-tg__links">
                {m.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      /* The name goes in the label. Six links all called
                         "Repository" are indistinguishable in a screen
                         reader's link list, which is how people navigate. */
                      aria-label={`${l.label} — ${m.name}`}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {ICONS[l.icon ?? "site"]}
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
