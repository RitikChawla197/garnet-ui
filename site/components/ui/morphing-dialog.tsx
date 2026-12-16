"use client"

import * as React from "react"
import "./morphing-dialog.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface MorphingDialogProps {
  title: string
  subtitle: string
  badge?: string
  description: string
  specs?: { label: string; value: string }[]
  className?: string
}

const INSTANT = { duration: 0 } as const
const DIALOG_SPRING = { type: "spring", stiffness: 360, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Morphing Dialog — Shared-element trigger card that morphs smoothly into a
 * focused dialog overlay with Escape handling and focus restoration.
 */
export function MorphingDialog({
  title,
  subtitle,
  badge,
  description,
  specs = [],
  className = "",
}: MorphingDialogProps) {
  const reduced = Boolean(useReducedMotion())
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const t = reduced ? INSTANT : DIALOG_SPRING

  const close = React.useCallback(() => {
    setOpen(false)
    requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        close()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, close])

  return (
    <LayoutGroup id={`rg-mdg-${id}`}>
      <div className={`rg-mdg ${className}`.trim()} data-open={open ? "on" : undefined}>
        <motion.button
          ref={triggerRef}
          type="button"
          layoutId={reduced ? undefined : `${id}-shell`}
          transition={t}
          className="rg-mdg__trigger"
          onClick={() => setOpen(true)}
          whileTap={reduced ? undefined : { scale: 0.98 }}
          style={{ opacity: open ? 0 : 1 }}
          tabIndex={open ? -1 : 0}
        >
          <div className="rg-mdg__top">
            {badge ? (
              <motion.span
                layoutId={reduced ? undefined : `${id}-badge`}
                transition={t}
                className="rg-mdg__badge"
              >
                {badge}
              </motion.span>
            ) : null}
            <span className="rg-mdg__expand" aria-hidden="true">
              Expand ↗
            </span>
          </div>
          <motion.span
            layoutId={reduced ? undefined : `${id}-title`}
            transition={t}
            className="rg-mdg__title"
          >
            {title}
          </motion.span>
          <span className="rg-mdg__sub">{subtitle}</span>
        </motion.button>

        <AnimatePresence>
          {open ? (
            <motion.div
              key="backdrop"
              className="rg-mdg__backdrop"
              initial={reduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduced ? INSTANT : { duration: 0.16 }}
              onClick={close}
            >
              <motion.div
                role="dialog"
                aria-modal="false"
                aria-label={title}
                layoutId={reduced ? undefined : `${id}-shell`}
                transition={t}
                className="rg-mdg__dialog"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="rg-mdg__top">
                  {badge ? (
                    <motion.span
                      layoutId={reduced ? undefined : `${id}-badge`}
                      transition={t}
                      className="rg-mdg__badge"
                    >
                      {badge}
                    </motion.span>
                  ) : null}
                  <motion.button
                    type="button"
                    className="rg-mdg__close"
                    aria-label="Close dialog"
                    whileTap={reduced ? undefined : { scale: 0.92 }}
                    transition={PRESS_SPRING}
                    onClick={close}
                    autoFocus
                  >
                    <svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                      <path d="M3 3l8 8M11 3l-8 8" />
                    </svg>
                  </motion.button>
                </div>

                <motion.h3
                  layoutId={reduced ? undefined : `${id}-title`}
                  transition={t}
                  className="rg-mdg__dialog-title"
                >
                  {title}
                </motion.h3>

                <motion.p
                  className="rg-mdg__desc"
                  initial={reduced ? false : { opacity: 0, y: 5, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={reduced ? INSTANT : { duration: 0.2, delay: 0.05 }}
                >
                  {description}
                </motion.p>

                {specs.length ? (
                  <motion.dl
                    className="rg-mdg__specs"
                    initial={reduced ? false : { opacity: 0, y: 5, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={reduced ? INSTANT : { duration: 0.2, delay: 0.09 }}
                  >
                    {specs.map((s) => (
                      <div key={s.label} className="rg-mdg__spec">
                        <dt>{s.label}</dt>
                        <dd>{s.value}</dd>
                      </div>
                    ))}
                  </motion.dl>
                ) : null}
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}

export default MorphingDialog
