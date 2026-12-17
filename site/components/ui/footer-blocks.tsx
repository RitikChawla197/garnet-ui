"use client"

import * as React from "react"
import "./footer-blocks.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface FooterLink {
  label: string
  href: string
}

export interface FooterColumn {
  heading: string
  links: FooterLink[]
}

export type FooterSocialPlatform = "github" | "x" | "discord" | "mail"

export interface FooterSocialItem {
  platform: FooterSocialPlatform
  label: string
  href: string
}

export interface FooterBlocksProps {
  brandName?: string
  tagline?: string
  statusText?: string
  columns: FooterColumn[]
  socials?: FooterSocialItem[]
  /** Render the embedded newsletter signup control. Defaults to true. */
  newsletter?: boolean
  newsletterPlaceholder?: string
  /** Optional handler invoked when a valid email is submitted. */
  onSubscribe?: (email: string) => void | Promise<void>
  copyright?: string
  legalLinks?: FooterLink[]
  /** Tighter spacing for compact showcase containers. */
  compact?: boolean
  className?: string
}

type SubState = "idle" | "submitting" | "done" | "error"

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.36, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

function SocialIcon({ platform }: { platform: FooterSocialPlatform }) {
  if (platform === "github") {
    return (
      <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true">
        <path d="M8 1.4a6.6 6.6 0 0 0-2.09 12.86c.33.06.45-.14.45-.32v-1.13c-1.83.4-2.22-.88-2.22-.88-.3-.76-.73-.96-.73-.96-.6-.4.04-.4.04-.4.66.05 1.01.68 1.01.68.59 1.01 1.54.72 1.92.55.06-.43.23-.72.42-.89-1.46-.17-3-.73-3-3.26 0-.72.26-1.3.68-1.76-.07-.17-.3-.84.06-1.75 0 0 .56-.18 1.82.67a6.3 6.3 0 0 1 3.3 0c1.26-.85 1.82-.67 1.82-.67.36.91.13 1.58.06 1.75.42.46.68 1.04.68 1.76 0 2.54-1.54 3.09-3.01 3.25.24.21.45.62.45 1.25v1.85c0 .18.12.39.46.32A6.6 6.6 0 0 0 8 1.4Z" />
      </svg>
    )
  }
  if (platform === "x") {
    return (
      <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
        <path d="M12.3 2h2.1l-4.6 5.25L15.2 14h-4.2l-3.3-4.3L3.9 14H1.8l4.9-5.6L1.5 2h4.3l3 3.95L12.3 2Zm-.7 10.8h1.16L5.1 3.15H3.86l7.74 9.65Z" />
      </svg>
    )
  }
  if (platform === "discord") {
    return (
      <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true">
        <path d="M12.9 3.6a10.4 10.4 0 0 0-2.6-.8l-.3.6a9.6 9.6 0 0 0-4 0l-.3-.6a10.4 10.4 0 0 0-2.6.8C1.5 6 1.1 8.4 1.3 10.7a10.6 10.6 0 0 0 3.2 1.6l.6-.9c-.4-.1-.8-.3-1.1-.6l.3-.2c2 .9 4.4.9 6.4 0l.3.2c-.3.3-.7.5-1.1.6l.6.9a10.6 10.6 0 0 0 3.2-1.6c.3-2.6-.4-5-1.8-7.1ZM6.1 9.3c-.6 0-1.1-.6-1.1-1.3s.5-1.3 1.1-1.3 1.1.6 1.1 1.3-.5 1.3-1.1 1.3Zm3.8 0c-.6 0-1.1-.6-1.1-1.3s.5-1.3 1.1-1.3 1.1.6 1.1 1.3-.5 1.3-1.1 1.3Z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="2" y="3.5" width="12" height="9" rx="2" />
      <path d="M2.6 4.4 L8 8.6 L13.4 4.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function BrandMark() {
  return (
    <svg className="rg-fb__mark" viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
      <polygon points="10,2 17,6.2 14.5,7.8 10,5.2 5.5,7.8 5.5,12.4 10,14.8 14.5,12.4 14.5,10 10,10 10,8.2 16.8,8.2 16.8,13.8 10,18 3.2,13.8 3.2,6.2" fill="currentColor" />
    </svg>
  )
}

export function FooterBlocks({
  brandName = "Garnet Cloud",
  tagline = "Composable UI & agent primitives shipped as clean React source.",
  statusText = "All systems operational",
  columns,
  socials = [],
  newsletter = true,
  newsletterPlaceholder = "you@company.com",
  onSubscribe,
  copyright = "© 2026 Garnet UI",
  legalLinks = [],
  compact = false,
  className = "",
}: FooterBlocksProps) {
  const reduce = useReducedMotion()
  const [email, setEmail] = React.useState("")
  const [status, setStatus] = React.useState<SubState>("idle")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = email.trim()
    if (!clean || !clean.includes("@") || !clean.includes(".")) {
      setStatus("error")
      return
    }
    setStatus("submitting")
    try {
      await onSubscribe?.(clean)
      setStatus("done")
      setEmail("")
    } catch {
      setStatus("error")
    }
  }

  return (
    <footer className={`rg-fb ${compact ? "rg-fb--compact" : ""} ${className}`.trim()}>
      <div className="rg-fb__main">
        <div className="rg-fb__brand-col">
          <div className="rg-fb__brand-row">
            <span className="rg-fb__logo-pill">
              <BrandMark />
            </span>
            <span className="rg-fb__brand">{brandName}</span>
            {statusText && (
              <span className="rg-fb__status">
                <span className="rg-fb__dot" aria-hidden="true" />
                {statusText}
              </span>
            )}
          </div>

          {tagline && <p className="rg-fb__tagline">{tagline}</p>}

          {newsletter && (
            <div className="rg-fb__news-wrap">
              <span className="rg-fb__news-label">Release notes</span>
              <motion.form
                className="rg-fb__form"
                data-status={status}
                onSubmit={handleSubmit}
                animate={
                  status === "error" && !reduce
                    ? { x: [0, -5, 4, -2, 0] }
                    : { x: 0 }
                }
                transition={status === "error" ? { duration: 0.3 } : INSTANT}
              >
                <input
                  type="email"
                  className="rg-fb__input"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (status === "error" || status === "done") setStatus("idle")
                  }}
                  placeholder={newsletterPlaceholder}
                  aria-label="Email address"
                  disabled={status === "submitting"}
                />
                <motion.button
                  type="submit"
                  className="rg-fb__sub-btn"
                  disabled={status === "submitting"}
                  whileTap={reduce || status === "submitting" ? undefined : { scale: 0.96 }}
                  transition={PRESS}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {status === "done" ? (
                      <motion.span
                        key="done"
                        className="rg-fb__sub-in"
                        initial={reduce ? false : { y: 4, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={reduce ? INSTANT : SWAP}
                      >
                        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
                          <motion.path
                            d="M3.5 8.5 L6.6 11.4 L12.5 4.8"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={reduce ? false : { pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={reduce ? INSTANT : { duration: 0.24, ease: EASE_OUT }}
                          />
                        </svg>
                        Subscribed
                      </motion.span>
                    ) : (
                      <motion.span
                        key={status}
                        className="rg-fb__sub-in"
                        initial={reduce ? false : { y: 4, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={reduce ? INSTANT : SWAP}
                      >
                        {status === "submitting" ? "Joining…" : "Subscribe"}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </motion.form>
            </div>
          )}
        </div>

        <nav
          className="rg-fb__cols"
          aria-label="Footer navigation"
          style={{ gridTemplateColumns: `repeat(${Math.min(columns.length, 4)}, minmax(0, 1fr))` }}
        >
          {columns.map((col) => (
            <div key={col.heading} className="rg-fb__col">
              <div className="rg-fb__col-head">{col.heading}</div>
              <ul className="rg-fb__list">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a className="rg-fb__link" href={link.href}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="rg-fb__bottom">
        <div className="rg-fb__legal">
          <span className="rg-fb__copy">{copyright}</span>
          {legalLinks.map((item) => (
            <a key={item.label} className="rg-fb__legal-link" href={item.href}>
              {item.label}
            </a>
          ))}
        </div>

        {socials.length > 0 && (
          <div className="rg-fb__socials">
            {socials.map((s) => (
              <motion.a
                key={s.label}
                className="rg-fb__social"
                href={s.href}
                aria-label={s.label}
                whileTap={reduce ? undefined : { scale: 0.94 }}
                transition={PRESS}
              >
                <SocialIcon platform={s.platform} />
              </motion.a>
            ))}
          </div>
        )}
      </div>
    </footer>
  )
}

export default FooterBlocks
