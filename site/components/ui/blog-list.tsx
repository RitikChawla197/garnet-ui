"use client"

import * as React from "react"
import "./blog-list.css"

export interface BlogPost {
  title: string
  href: string
  excerpt?: string
  /** YYYY-MM-DD. */
  date: string
  dateLabel?: string
  /** Each one is its own link, so they must sit above the card overlay. */
  tags?: { label: string; href: string }[]
  author?: { name: string; href?: string }
  /** Minutes. Omit and it is estimated from the excerpt. */
  readingMinutes?: number
}

export interface BlogListProps {
  posts?: BlogPost[]
  title?: string
  className?: string
}

const POSTS: BlogPost[] = [
  {
    title: "The accept attribute does not do what you think",
    href: "#",
    excerpt:
      "It filters the file picker and nothing else. A file that arrives by drop never passed the rule the dialog enforced, which is why so many upload fields accept a .exe quietly.",
    date: "2026-12-18",
    dateLabel: "18 December 2026",
    tags: [{ label: "Forms", href: "#" }, { label: "A11y", href: "#" }],
    author: { name: "Asha Verghese", href: "#" },
    readingMinutes: 6,
  },
  {
    title: "Why your logo row looks unbalanced",
    href: "#",
    excerpt:
      "Everyone sets a uniform height, which is the one normalisation that cannot work when the artwork ranges from a square monogram to a four-to-one wordmark. Match area instead.",
    date: "2026-12-11",
    dateLabel: "11 December 2026",
    tags: [{ label: "Design", href: "#" }],
    author: { name: "Mira Okonkwo", href: "#" },
    readingMinutes: 4,
  },
  {
    title: "A day is not always 24 hours",
    href: "#",
    excerpt:
      "Dividing elapsed seconds by 86400 reports yesterday evening as two days ago across a daylight-saving change, and calls six last night eighteen hours rather than yesterday.",
    date: "2026-12-03",
    dateLabel: "3 December 2026",
    tags: [{ label: "Dates", href: "#" }, { label: "i18n", href: "#" }],
    author: { name: "Tobias Lund" },
    readingMinutes: 9,
  },
]

export function BlogList({ posts = POSTS, title = "Writing", className }: BlogListProps) {
  return (
    <section className={["rg-bl", className].filter(Boolean).join(" ")}>
      <h2 className="rg-bl__title">{title}</h2>

      <ul className="rg-bl__list">
        {posts.map((p) => (
          <li key={p.href + p.title} className="rg-bl__card">
            <h3 className="rg-bl__h">
              {/*
                One link, spread over the card with ::after. Nesting a link
                inside a link is invalid HTML and React will hydrate it
                into something neither you nor the browser intended, so the
                whole-card target has to be an overlay rather than a wrapper.
              */}
              <a href={p.href} className="rg-bl__overlay">
                {p.title}
              </a>
            </h3>

            <p className="rg-bl__meta">
              <time dateTime={p.date}>{p.dateLabel ?? p.date}</time>
              {p.readingMinutes ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{p.readingMinutes} min read</span>
                </>
              ) : null}
              {p.author ? (
                <>
                  <span aria-hidden="true">·</span>
                  {p.author.href ? (
                    /* Above the overlay, or the card swallows it. */
                    <a className="rg-bl__inline" href={p.author.href}>
                      {p.author.name}
                    </a>
                  ) : (
                    <span>{p.author.name}</span>
                  )}
                </>
              ) : null}
            </p>

            {p.excerpt ? <p className="rg-bl__excerpt">{p.excerpt}</p> : null}

            {p.tags?.length ? (
              <ul className="rg-bl__tags">
                {p.tags.map((t) => (
                  <li key={t.label}>
                    <a href={t.href} className="rg-bl__inline">
                      {t.label}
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
