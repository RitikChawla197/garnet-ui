"use client"

import * as React from "react"
import "./culio-coming-soon.css"
import { motion, useReducedMotion } from "motion/react"
import { HatchedFrame } from "@/components/ui/hatched-frame"
import { LetterRollButton } from "@/components/ui/letter-roll-button"
import { WaitlistEnvelope } from "@/components/ui/waitlist-envelope"
import { NumberTicker } from "@/components/ui/number-ticker"

/* ----------------------------------------------------------------- template */

export function CulioComingSoonTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [joined, setJoined] = React.useState(false)

  const rise = (delay = 0) =>
    reduced
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3, delay } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { type: "spring" as const, stiffness: 260, damping: 30, delay },
        }

  return (
    <div className="gt-cul" data-theme="light">
      <HatchedFrame edges="all" band={28} pitch={9}>
        <div className="gt-cul__page">
          {/* ------------------------------------------------------- nav */}
          <header className="gt-cul__nav">
            <a className="gt-cul__brand" href="#top">
              <span className="gt-cul__mark" aria-hidden>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <rect
                      key={i}
                      x="11.1"
                      y="1"
                      width="1.8"
                      height="6.4"
                      rx="0.9"
                      transform={`rotate(${i * 30} 12 12)`}
                    />
                  ))}
                  <circle cx="12" cy="12" r="3.1" />
                </svg>
              </span>
              Culio
            </a>

            <nav className="gt-cul__links" aria-label="Primary">
              {[["Home", "#top"], ["Our roadmap", "#roadmap"], ["Contact us", "#contact"]].map(([l, h], i) => (
                <a key={l} href={h} className="gt-cul__link" data-on={i === 0 ? "true" : undefined}>
                  {l}
                </a>
              ))}
            </nav>

            <LetterRollButton href="#demo" size="sm">
              Request Demo
            </LetterRollButton>
          </header>

          {/* ------------------------------------------------------ hero */}
          <main className="gt-cul__main" id="top">
            <motion.span className="gt-cul__badge" {...rise(0.05)}>
              <span className="gt-cul__badge-dot" aria-hidden />
              Join the early access
            </motion.span>

            <motion.h1 className="gt-cul__h1" {...rise(0.12)}>
              We&rsquo;re getting ready
              <br />
              to launch soon
            </motion.h1>

            <motion.p className="gt-cul__lede" {...rise(0.2)}>
              Culio gives your restaurant AI-driven engagement, automated ordering and the strategic intelligence to turn
              every diner into a lifelong regular.
            </motion.p>

            <motion.div className="gt-cul__join" {...rise(0.28)} id="demo">
              <WaitlistEnvelope
                placeholder="Enter your email"
                queueNumber="318"
                onSubmitEmail={() => setJoined(true)}
              />
            </motion.div>

            <motion.p className="gt-cul__limit" {...rise(0.34)} aria-live="polite">
              {joined ? (
                "You're on the list — we'll be in touch before launch."
              ) : (
                <>
                  Early access spots are limited —{" "}
                  <strong>
                    <NumberTicker value={318} /> of 500
                  </strong>{" "}
                  claimed
                </>
              )}
            </motion.p>
          </main>

          {/* ---------------------------------------------------- footer */}
          <footer className="gt-cul__foot" id="contact">
            <span>© 2026 Culio. All rights reserved.</span>
            <span className="gt-cul__foot-mid">A Garnet UI template</span>
            <span className="gt-cul__foot-links">
              <a href="#privacy">Privacy</a>
              <a href="#terms">Terms</a>
            </span>
          </footer>
        </div>
      </HatchedFrame>
    </div>
  )
}

export default CulioComingSoonTemplate
