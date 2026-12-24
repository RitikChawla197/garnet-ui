"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { ILLUSTRATION_RENDERERS } from "@/components/illustrationRenderers"
import type { SpringPlay } from "@/components/ui/spring-illustration"
import type { IllustrationScene } from "@/content/illustrations"

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function IllustrationCard({
  setSlug,
  scene,
  index,
  size = 132,
  play = "loop",
  href,
}: {
  setSlug: string
  scene: IllustrationScene
  index: number
  size?: number
  play?: SpringPlay
  /** Omit to render a plain, non-navigating tile. */
  href?: string
}) {
  const reduce = useReducedMotion()
  const render = ILLUSTRATION_RENDERERS[setSlug]

  const body = (
    <>
      <div className="ill-card__stage">
        {render ? render(scene.id, size, play) : null}
      </div>
      <figcaption className="ill-card__cap">
        <h3>{scene.title}</h3>
        <p>{scene.blurb}</p>
      </figcaption>
    </>
  )

  return (
    <motion.figure
      className="ill-card"
      initial={reduce ? false : { opacity: 0, y: 16, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.2, margin: "0px 0px 10% 0px" }}
      transition={
        reduce
          ? { duration: 0 }
          : { duration: 0.42, ease: EASE, delay: index < 6 ? index * 0.06 : 0 }
      }
    >
      {href ? (
        /* The whole tile is the target, not just the title — a 230px card
           with a four-word link in it is a needlessly small thing to hit. */
        <Link href={href} className="ill-card__link">
          {body}
        </Link>
      ) : (
        body
      )}
    </motion.figure>
  )
}
