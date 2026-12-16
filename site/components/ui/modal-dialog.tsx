"use client"

import * as React from "react"
import "./modal-dialog.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ModalDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  triggerLabel?: string
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm?: () => void
  /** Renders backdrop inline inside its stage container instead of fixed full-viewport. */
  contained?: boolean
  children?: React.ReactNode
  className?: string
}

const INSTANT = { duration: 0 } as const
const POP = { type: "spring" as const, duration: 0.36, bounce: 0.22 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

export function ModalDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  triggerLabel = "Open Dialog",
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  contained = false,
  children,
  className = "",
}: ModalDialogProps) {
  const reduce = useReducedMotion()
  const titleId = React.useId()
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(next)
      onOpenChange?.(next)
      if (!next) {
        window.requestAnimationFrame(() => triggerRef.current?.focus())
      }
    },
    [controlledOpen, onOpenChange],
  )

  React.useEffect(() => {
    if (!isOpen || contained) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen, contained])

  React.useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
        setOpen(false)
        return
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [isOpen, setOpen])

  return (
    <div className={`rg-mdl ${className}`} data-contained={contained ? "on" : undefined}>
      <motion.button
        ref={triggerRef}
        type="button"
        className="rg-mdl__trigger"
        onClick={() => setOpen(true)}
        whileTap={reduce ? undefined : { scale: 0.96 }}
        transition={PRESS}
      >
        {triggerLabel}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="overlay"
            className="rg-mdl__backdrop"
            data-contained={contained ? "on" : undefined}
            initial={reduce ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0 }}
            transition={reduce ? INSTANT : { duration: 0.18 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="rg-mdl__panel"
              initial={reduce ? false : { opacity: 0, scale: 0.95, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6, filter: "blur(3px)" }}
              transition={reduce ? INSTANT : POP}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rg-mdl__head">
                <h3 id={titleId} className="rg-mdl__title">{title}</h3>
                <button
                  type="button"
                  className="rg-mdl__close"
                  onClick={() => setOpen(false)}
                  aria-label="Close dialog"
                >
                  ×
                </button>
              </div>
              {description && <p className="rg-mdl__desc">{description}</p>}
              {children && <div className="rg-mdl__body">{children}</div>}
              <div className="rg-mdl__foot">
                <motion.button
                  type="button"
                  className="rg-mdl__btn rg-mdl__btn--ghost"
                  onClick={() => setOpen(false)}
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  transition={PRESS}
                >
                  {cancelLabel}
                </motion.button>
                <motion.button
                  type="button"
                  className="rg-mdl__btn rg-mdl__btn--primary"
                  onClick={() => {
                    onConfirm?.()
                    setOpen(false)
                  }}
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  transition={PRESS}
                >
                  {confirmLabel}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
