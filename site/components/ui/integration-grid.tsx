"use client"

import * as React from "react"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import "./integration-grid.css"

export interface Integration {
  name: string
  category: string
  description: string
  href?: string
  /** Two letters drawn as the mark. Derived from the name if absent. */
  initials?: string
  connected?: boolean
}

export interface IntegrationGridProps {
  integrations?: Integration[]
  title?: string
  className?: string
}

const ITEMS: Integration[] = [
  { name: "Postgres", category: "Data", description: "Read and write your primary store.", connected: true },
  { name: "Snowflake", category: "Data", description: "Warehouse queries on a schedule." },
  { name: "Stripe", category: "Payments", description: "Subscriptions, invoices and webhooks.", connected: true },
  { name: "Linear", category: "Planning", description: "Issues, cycles and project status." },
  { name: "Figma", category: "Design", description: "Pull frames and design tokens." },
  { name: "Sentry", category: "Observability", description: "Errors, traces and release health." },
  { name: "Vercel", category: "Deploys", description: "Preview URLs on every pull request.", connected: true },
  { name: "Slack", category: "Comms", description: "Alerts into the channel that owns them." },
  { name: "Notion", category: "Docs", description: "Sync pages and databases both ways." },
]

const initialsOf = (n: string) =>
  n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase()

const hueOf = (n: string) => {
  let h = 0
  for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360
  return h
}

export function IntegrationGrid({
  integrations = ITEMS,
  title = "Integrations",
  className,
}: IntegrationGridProps) {
  const [query, setQuery] = React.useState("")
  /* Value-debounced, so the filter cannot run against a stale closure
     and a fast typist does not trigger a pass per keystroke. */
  const { value: q, pending } = useDebouncedValue(query, 200, { maxWait: 800 })
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")

  const shown = React.useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return integrations
    return integrations.filter((i) =>
      [i.name, i.category, i.description].some((f) => f.toLowerCase().includes(needle)),
    )
  }, [integrations, q])

  return (
    <section className={["rg-ig", className].filter(Boolean).join(" ")}>
      <header className="rg-ig__head">
        <h2>{title}</h2>
        <div className="rg-ig__search">
          <label className="rg-sr" htmlFor={`rg-ig-${uid}`}>
            Filter {title.toLowerCase()}
          </label>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M16.5 16.5L21 21" strokeLinecap="round" />
          </svg>
          <input
            id={`rg-ig-${uid}`}
            type="search"
            value={query}
            placeholder="Filter..."
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      {/*
        Filtering rewrites the list silently. Someone using a screen reader
        types and is told nothing at all - no count, no "no results", no
        indication the page reacted. This is the live region that makes a
        filter usable without sight of it, and it is almost always absent.
      */}
      <p className="rg-sr" role="status" aria-live="polite">
        {pending ? "" : `${shown.length} of ${integrations.length} shown`}
      </p>

      {shown.length === 0 ? (
        <div className="rg-ig__empty">
          <p>
            Nothing matches <strong>{q}</strong>.
          </p>
          <button type="button" onClick={() => setQuery("")}>
            Clear the filter
          </button>
        </div>
      ) : (
        <ul className="rg-ig__grid">
          {shown.map((i) => (
            <li key={i.name} className="rg-ig__card">
              <span className="rg-ig__mark" style={{ ["--rg-ig-h" as string]: hueOf(i.name) }} aria-hidden="true">
                {i.initials ?? initialsOf(i.name)}
              </span>
              <div className="rg-ig__body">
                <h3>
                  {i.href ? (
                    <a href={i.href} className="rg-ig__overlay">
                      {i.name}
                    </a>
                  ) : (
                    i.name
                  )}
                </h3>
                <p className="rg-ig__cat">{i.category}</p>
                <p className="rg-ig__desc">{i.description}</p>
              </div>
              {i.connected ? (
                /* A word, not a green dot on its own. */
                <span className="rg-ig__on">Connected</span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
