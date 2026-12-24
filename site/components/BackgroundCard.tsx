"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { Backdrop, type BackdropVariant } from "@/components/ui/backdrop"
import { LiveBackdrop, type LiveVariant } from "@/components/ui/live-backdrop"
import type { BackgroundEntry } from "@/content/backgrounds"

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function BackgroundCard({
  entry,
  index,
  href,
  tall,
}: {
  entry: BackgroundEntry
  index: number
  href?: string
  tall?: boolean
}) {
  const reduce = useReducedMotion()

  const body = (
    <>
      {/* anchor="absolute" rather than fixed, so the backdrop fills this
          panel instead of the viewport. The panel is the positioned,
          clipped ancestor that makes that work. */}
      <div className="bg-card__stage" data-tall={tall || undefined}>
        {entry.live ? (
          <LiveBackdrop variant={entry.variant as LiveVariant} anchor="absolute" />
        ) : (
          <Backdrop variant={entry.variant as BackdropVariant} anchor="absolute" />
        )}
      </div>
      <div className="bg-card__cap">
        <h3>{entry.title}</h3>
        <p>{entry.tagline}</p>
      </div>
    </>
  )

  return (
    <motion.figure
      className="bg-card"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2, margin: "0px 0px 10% 0px" }}
      transition={
        reduce ? { duration: 0 } : { duration: 0.42, ease: EASE, delay: index < 6 ? index * 0.06 : 0 }
      }
    >
      {href ? (
        <Link href={href} className="bg-card__link">
          {body}
        </Link>
      ) : (
        body
      )}
    </motion.figure>
  )
}
