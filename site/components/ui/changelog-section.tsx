"use client"

import * as React from "react"
import "./changelog-section.css"

export type ChangeKind = "added" | "fixed" | "changed" | "removed"

export interface ChangeEntry {
  kind: ChangeKind
  text: string
}

export interface ChangelogRelease {
  version: string
  /** YYYY-MM-DD. Machine-readable; `dateLabel` is what the reader sees. */
  date: string
  dateLabel?: string
  title?: string
  changes: ChangeEntry[]
  /** Marks the newest release. */
  latest?: boolean
}

export interface ChangelogSectionProps {
  releases?: ChangelogRelease[]
  title?: string
  className?: string
}

const KIND_LABEL: Record<ChangeKind, string> = {
  added: "Added",
  fixed: "Fixed",
  changed: "Changed",
  removed: "Removed",
}

const RELEASES: ChangelogRelease[] = [
  {
    version: "2.4.0",
    date: "2026-12-23",
    dateLabel: "23 December 2026",
    title: "Utils, and the tests that come with them",
    latest: true,
    changes: [
      { kind: "added", text: "A Utils shelf: eight pure functions and seven hooks, nine of them shipping a test file." },
      { kind: "added", text: "Area, sparkline, radial gauge and calendar heatmap charts." },
      { kind: "fixed", text: "parseColor returned an object full of NaN for a bad hex digit instead of null." },
      { kind: "changed", text: "relativeTime picks the day unit by calendar date rather than elapsed hours." },
    ],
  },
  {
    version: "2.3.1",
    date: "2026-12-15",
    dateLabel: "15 December 2026",
    changes: [
      { kind: "fixed", text: "Scratch Card Reveal drew its foil at 62% in the catalogue's compact view." },
      { kind: "fixed", text: "Footer text failed contrast in dark mode, at roughly 2.3 to 1." },
      { kind: "removed", text: "The permanent idle shimmer on field scenes, which ran the page at 13fps." },
    ],
  },
  {
    version: "2.3.0",
    date: "2026-12-07",
    dateLabel: "7 December 2026",
    title: "Blocks",
    changes: [
      { kind: "added", text: "Thirteen page sections: pricing, hero, sign-in, FAQ, stats and the rest." },
      { kind: "changed", text: "Block cards measure their own scale instead of a hardcoded 0.305." },
    ],
  },
]

export function ChangelogSection({
  releases = RELEASES,
  title = "Changelog",
  className,
}: ChangelogSectionProps) {
  const anchor = (v: string) => `v${v.replace(/\./g, "-")}`

  return (
    <section className={["rg-chg", className].filter(Boolean).join(" ")}>
      <h2 className="rg-chg__title">{title}</h2>

      {/* Newest first, which is the one thing every changelog agrees on. */}
      <ol className="rg-chg__list">
        {releases.map((r) => (
          <li key={r.version}>
            <article
              id={anchor(r.version)}
              className="rg-chg__release"
              aria-labelledby={`${anchor(r.version)}-h`}
            >
              <header className="rg-chg__head">
                <h3 id={`${anchor(r.version)}-h`}>
                  <a href={`#${anchor(r.version)}`} aria-label={`Link to version ${r.version}`}>
                    {r.version}
                  </a>
                  {r.latest ? <em className="rg-chg__latest">latest</em> : null}
                </h3>
                <time dateTime={r.date}>{r.dateLabel ?? r.date}</time>
              </header>

              {r.title ? <p className="rg-chg__sub">{r.title}</p> : null}

              <ul className="rg-chg__changes">
                {r.changes.map((c, i) => (
                  <li key={i} data-kind={c.kind}>
                    {/* A word, not only a coloured dot. Kind is information,
                        and colour alone does not carry it to a reader who
                        cannot distinguish the hues or is not looking. */}
                    <span className="rg-chg__kind">{KIND_LABEL[c.kind]}</span>
                    <span className="rg-chg__text">{c.text}</span>
                  </li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}
