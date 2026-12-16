"use client"

import * as React from "react"
import "./skeleton-loader.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface SkeletonLoaderProps {
  loading?: boolean
  variant?: "profile" | "article"
  children?: React.ReactNode
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.32, bounce: 0.1 }

export function SkeletonLoader({
  loading = true,
  variant = "profile",
  children,
  className = "",
}: SkeletonLoaderProps) {
  const reduce = useReducedMotion()

  return (
    <div className={`rg-skl ${className}`} data-reduced={reduce ? "on" : undefined}>
      <AnimatePresence mode="popLayout" initial={false}>
        {loading ? (
          <motion.div
            key="skeleton"
            className="rg-skl__panel"
            aria-busy="true"
            aria-label="Loading content"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {variant === "profile" ? (
              <>
                <div className="rg-skl__row">
                  <span className="rg-skl__bone rg-skl__avatar" />
                  <div className="rg-skl__col">
                    <span className="rg-skl__bone rg-skl__line rg-skl__line--md" />
                    <span className="rg-skl__bone rg-skl__line rg-skl__line--sm" />
                  </div>
                  <span className="rg-skl__bone rg-skl__pill" />
                </div>
                <span className="rg-skl__bone rg-skl__card" />
                <div className="rg-skl__tags">
                  <span className="rg-skl__bone rg-skl__tag" />
                  <span className="rg-skl__bone rg-skl__tag" />
                </div>
              </>
            ) : (
              <>
                <span className="rg-skl__bone rg-skl__line rg-skl__line--lg" />
                <span className="rg-skl__bone rg-skl__line rg-skl__line--md" />
                <span className="rg-skl__bone rg-skl__card" />
              </>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="loaded"
            className="rg-skl__panel"
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={reduce ? INSTANT : SWAP}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
