"use client"

import * as React from "react"
import "./not-found-page.css"

export interface NotFoundDestination {
  label: string
  href: string
  hint?: string
  /** Extra words that should match this entry in the search box. */
  keywords?: string[]
}

export interface NotFoundPageProps {
  code?: string
  title?: string
  message?: string
  destinations?: NotFoundDestination[]
  /** Where "Report this link" goes. Omit to leave it out. */
  reportHref?: string
  className?: string
}

const DESTINATIONS: NotFoundDestination[] = [
  { label: "Components", href: "/components", hint: "Every component, searchable", keywords: ["ui", "library", "catalogue"] },
  { label: "Blocks", href: "/blocks", hint: "Whole sections, ready to paste", keywords: ["sections", "layout"] },
  { label: "Templates", href: "/templates", hint: "Full pages", keywords: ["pages", "starter"] },
  { label: "Charts", href: "/charts", hint: "SVG, no charting dependency", keywords: ["graph", "data", "viz"] },
  { label: "Utils", href: "/utils", hint: "Functions and hooks, with tests", keywords: ["helpers", "hooks"] },
  { label: "Illustrations", href: "/illustrations", hint: "Animated SVG scenes", keywords: ["svg", "art", "motion"] },
  { label: "Backgrounds", href: "/backgrounds", hint: "Live canvas backdrops", keywords: ["backdrop", "canvas"] },
  { label: "Installation", href: "/docs/installation", hint: "Get set up", keywords: ["start", "setup", "install", "cli"] },
]

/* Accents folded, so searching "parametre" still finds "Paramètre" and a
   pasted term with a combining mark behaves like the typed one. */
const fold = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()

export function NotFoundPage({
  code = "404",
  title = "We couldn't find that page",
  message = "The link may be out of date, or the page may have moved. Here's everything else.",
  destinations = DESTINATIONS,
  reportHref,
  className = "",
}: NotFoundPageProps) {
  const [query, setQuery] = React.useState("")
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const [canGoBack, setCanGoBack] = React.useState(false)

  /* Focus the message, not the top of the document. Someone who followed a
     dead link should hear what went wrong, rather than the whole nav again
     before reaching it. */
  React.useEffect(() => {
    headingRef.current?.focus()
  }, [])

  /* A Back button with no history behind it does nothing when pressed,
     which is worse than not offering it. Checked on the client only,
     because the server cannot know. */
  React.useEffect(() => {
    setCanGoBack(typeof window !== "undefined" && window.history.length > 1)
  }, [])

  const results = React.useMemo(() => {
    const q = fold(query)
    if (!q) return destinations
    return destinations.filter((d) =>
      fold([d.label, d.hint ?? "", ...(d.keywords ?? [])].join(" ")).includes(q),
    )
  }, [query, destinations])

  return (
    <section className={`rg-nf ${className}`.trim()}>
      <div className="rg-nf__inner">
        <div className="rg-nf__head">
          {/* Decorative: a screen reader should hear the sentence, not the
              digits, so the number is hidden and the status is written out. */}
          <p className="rg-nf__code" aria-hidden="true">
            {code}
          </p>
          <h1 className="rg-nf__title" ref={headingRef} tabIndex={-1}>
            {title}
          </h1>
          <p className="rg-nf__msg">{message}</p>

          <div className="rg-nf__actions">
            <a className="rg-nf__btn rg-nf__btn--primary" href="/">
              Go to the homepage
            </a>
            {canGoBack ? (
              <button
                type="button"
                className="rg-nf__btn"
                onClick={() => window.history.back()}
              >
                Back to the previous page
              </button>
            ) : null}
          </div>
        </div>

        <form
          className="rg-nf__search"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <label className="rg-nf__label" htmlFor="rg-nf-q">
            Search the site
          </label>
          <input
            id="rg-nf-q"
            className="rg-nf__input"
            type="search"
            value={query}
            placeholder="Try “charts” or “install”"
            autoComplete="off"
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {/* Announced, so a filtered list is not a silent change for anyone
            who cannot see it shrink. */}
        <p className="rg-sr" role="status" aria-live="polite">
          {query
            ? `${results.length} ${
                results.length === 1 ? "place matches" : "places match"
              } \u201c${query}\u201d`
            : ""}
        </p>

        {results.length > 0 ? (
          <ul className="rg-nf__list">
            {results.map((d) => (
              <li key={d.href} className="rg-nf__item">
                <a className="rg-nf__link" href={d.href}>
                  <span className="rg-nf__linkLabel">{d.label}</span>
                  {d.hint ? <span className="rg-nf__hint">{d.hint}</span> : null}
                  <svg className="rg-nf__arrow" viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M5.5 3.5 10 8l-4.5 4.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rg-nf__empty">
            Nothing matches <strong>{query}</strong>.{" "}
            <button type="button" className="rg-nf__clear" onClick={() => setQuery("")}>
              Clear the search
            </button>
          </p>
        )}

        {reportHref ? (
          <p className="rg-nf__report">
            Followed a link from somewhere on this site?{" "}
            <a href={reportHref}>Tell us where it was</a>.
          </p>
        ) : null}
      </div>
    </section>
  )
}
