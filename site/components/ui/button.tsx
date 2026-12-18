"use client"

import * as React from "react"
import "./button.css"
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react"

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive"
export type ButtonSize = "sm" | "md" | "lg" | "icon"

interface ClickPulse {
  id: number
  x: number
  y: number
  size: number
}

export interface ButtonProps {
  children?: React.ReactNode
  /** Visual surface hierarchy variant. Defaults to "primary". */
  variant?: ButtonVariant
  /** Control dimensions: sm (32px), md (38px), lg (44px), or square icon (38x38px). */
  size?: ButtonSize
  /** Optional leading icon slot rendered before children. */
  leftIcon?: React.ReactNode
  /** Optional trailing icon slot rendered after children (nudges dynamically on hover). */
  rightIcon?: React.ReactNode
  /** Morph label smoothly into an inline loading spinner state. */
  loading?: boolean
  /** Optional label shown beside the spinner while loading. */
  loadingLabel?: React.ReactNode
  /** Morph label smoothly into an animated checkmark completion state. */
  success?: boolean
  /** Optional label shown beside the checkmark when success=true. */
  successLabel?: React.ReactNode
  /** Rare UI-inspired interactive delete confirmation (trash lid + confirm/cancel drawer). */
  confirmDelete?: boolean
  /** Called when confirmDelete is confirmed. */
  onConfirm?: () => void
  /** Called when confirmDelete is canceled. */
  onCancel?: () => void
  /** Stretch button across the full container width. */
  fullWidth?: boolean
  disabled?: boolean
  type?: "button" | "submit" | "reset"
  ariaLabel?: string
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP = { type: "spring" as const, duration: 0.44, bounce: 0.14 }
const POP = { type: "spring" as const, stiffness: 460, damping: 24, mass: 0.55 }
const PRESS = { type: "spring" as const, stiffness: 600, damping: 18, mass: 0.45 }
const TRACK = { stiffness: 420, damping: 36, mass: 0.35 } as const
const LID_SPRING = { type: "spring" as const, stiffness: 360, damping: 26 }
const PANEL_SPRING = { type: "spring" as const, stiffness: 420, damping: 36, mass: 0.65 }
const SETTLE_NUDGE = { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const }
const EASE_OUT = [0.22, 1, 0.36, 1] as const

const swapVariants: Variants = {
  enter: { y: 6, opacity: 0, filter: "blur(4px)" },
  center: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: { y: -6, opacity: 0, filter: "blur(4px)" },
}

function InlineSpinner() {
  return (
    <svg className="rg-btn__spin" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.8" />
      <path d="M14 8 A6 6 0 0 0 8 2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  )
}

function InlineCheck({ reduce }: { reduce: boolean | null }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
      <motion.path
        d="M3.5 8.4 L6.7 11.4 L12.5 4.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? INSTANT : { duration: 0.28, ease: EASE_OUT }}
      />
    </svg>
  )
}

function ConfirmDeleteButton({
  children,
  size,
  disabled,
  ariaLabel,
  onConfirm,
  onCancel,
  className,
}: {
  children?: React.ReactNode
  size: ButtonSize
  disabled: boolean
  ariaLabel?: string
  onConfirm?: () => void
  onCancel?: () => void
  className: string
}) {
  const reduce = useReducedMotion()
  const [open, setOpen] = React.useState(false)
  const [status, setStatus] = React.useState<"idle" | "deleted" | "kept">("idle")
  const [boxWidth, setBoxWidth] = React.useState<number | null>(null)
  const [animateBox, setAnimateBox] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const panelWrapRef = React.useRef<HTMLDivElement | null>(null)
  const firstMeasureRef = React.useRef(true)
  const settle = useMotionValue(1)
  const label = children ?? "Delete"

  const resolve = React.useCallback(
    (next: "deleted" | "kept") => {
      setOpen(false)
      setStatus(next)
      if (next === "deleted") onConfirm?.()
      else onCancel?.()
    },
    [onCancel, onConfirm],
  )

  React.useLayoutEffect(() => {
    const trigEl = triggerRef.current
    if (!trigEl) return
    const trigW = trigEl.offsetWidth
    const panelW = open && panelWrapRef.current ? panelWrapRef.current.offsetWidth : 0
    const next = trigW + panelW
    setBoxWidth((prev) => (prev === next ? prev : next))
    if (firstMeasureRef.current) {
      firstMeasureRef.current = false
      window.requestAnimationFrame(() => setAnimateBox(true))
    }
  }, [open, status, size, label])

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        resolve("kept")
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open, resolve])

  React.useEffect(() => {
    if (status === "idle") return
    const nudge =
      status === "kept" && !reduce
        ? animate(settle, [1, 0.86, 1], SETTLE_NUDGE)
        : null
    const done = window.setTimeout(() => setStatus("idle"), status === "deleted" ? 1350 : 500)
    return () => {
      nudge?.stop()
      window.clearTimeout(done)
    }
  }, [status, reduce, settle])

  return (
    <motion.div
      ref={rootRef}
      className={`rg-del rg-btn--${size} ${className}`.trim()}
      data-open={open ? "on" : undefined}
      data-status={status}
      data-disabled={disabled ? "on" : undefined}
      animate={!reduce && boxWidth !== null ? { width: boxWidth } : undefined}
      transition={reduce || !animateBox ? INSTANT : PANEL_SPRING}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          resolve("kept")
          triggerRef.current?.focus()
        }
      }}
    >
      <div className="rg-del__track">
        <motion.button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel ?? (typeof label === "string" ? label : "Delete")}
          aria-expanded={open}
          className="rg-del__trigger"
          onClick={() => {
            if (disabled) return
            if (open) {
              resolve("kept")
              triggerRef.current?.focus()
              return
            }
            setStatus("idle")
            setOpen(true)
          }}
          whileTap={reduce || disabled ? undefined : { scale: 0.96 }}
          transition={PRESS}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {status === "deleted" ? (
              <motion.span
                key="deleted"
                className="rg-del__inner"
                variants={swapVariants}
                initial={reduce ? false : "enter"}
                animate="center"
                exit={reduce ? { opacity: 0, transition: INSTANT } : "exit"}
                transition={reduce ? INSTANT : SWAP}
              >
                <InlineCheck reduce={reduce} />
                {size !== "icon" && <span>Deleted</span>}
              </motion.span>
            ) : (
              <motion.span
                key={open ? "confirm" : "bin"}
                className="rg-del__inner"
                variants={swapVariants}
                initial={reduce ? false : "enter"}
                animate="center"
                exit={reduce ? { opacity: 0, transition: INSTANT } : "exit"}
                transition={reduce ? INSTANT : SWAP}
              >
                <motion.svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ overflow: "visible", scale: settle }}
                  aria-hidden="true"
                >
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                  <motion.g
                    style={{ transformBox: "view-box", transformOrigin: "3px 6px" }}
                    animate={{ rotate: open ? -38 : 0 }}
                    transition={reduce ? INSTANT : LID_SPRING}
                  >
                    <path d="M3 6h18" />
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </motion.g>
                </motion.svg>
                {size !== "icon" && <span>{open ? "Confirm?" : label}</span>}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        <div
          ref={panelWrapRef}
          className="rg-del__panel-wrap"
          aria-hidden={!open}
          style={{ pointerEvents: open ? "auto" : "none" }}
        >
          <motion.div
            className="rg-del__panel"
            animate={{ opacity: open ? 1 : 0 }}
            transition={reduce ? INSTANT : { duration: 0.16, ease: EASE_OUT }}
          >
            <motion.button
              type="button"
              tabIndex={open ? 0 : -1}
              className="rg-del__act rg-del__act--yes"
              aria-label="Confirm delete"
              onClick={() => {
                resolve("deleted")
                triggerRef.current?.focus()
              }}
              whileTap={reduce ? undefined : { scale: 0.9 }}
            >
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4.5 12.5 9.5 17.5 19.5 7" />
              </svg>
            </motion.button>
            <motion.button
              type="button"
              tabIndex={open ? 0 : -1}
              className="rg-del__act rg-del__act--no"
              aria-label="Cancel delete"
              onClick={() => {
                resolve("kept")
                triggerRef.current?.focus()
              }}
              whileTap={reduce ? undefined : { scale: 0.9 }}
            >
              <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6 18 18M18 6 6 18" />
              </svg>
            </motion.button>
          </motion.div>
        </div>
      </div>

      <span role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
        {status === "deleted" ? "Deleted" : status === "kept" ? "Kept" : ""}
      </span>
    </motion.div>
  )
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  loading = false,
  loadingLabel,
  success = false,
  successLabel,
  confirmDelete = false,
  onConfirm,
  onCancel,
  fullWidth = false,
  disabled = false,
  type = "button",
  ariaLabel,
  onClick,
  className = "",
}: ButtonProps) {
  const reduce = useReducedMotion()
  const btnRef = React.useRef<HTMLButtonElement | null>(null)
  const measureRef = React.useRef<HTMLSpanElement | null>(null)
  const firstMeasureRef = React.useRef(true)
  const pulseIdRef = React.useRef(0)

  const [hovered, setHovered] = React.useState(false)
  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null)
  const [animateWidth, setAnimateWidth] = React.useState(false)
  const [pulses, setPulses] = React.useState<ClickPulse[]>([])

  const mouseX = useMotionValue(60)
  const mouseY = useMotionValue(19)
  const smoothX = useSpring(mouseX, TRACK)
  const smoothY = useSpring(mouseY, TRACK)
  const spotBg = useTransform([smoothX, smoothY], ([x, y]) => {
    return `radial-gradient(84px circle at ${x}px ${y}px, var(--bn-spot-col), transparent 72%)`
  })

  const shouldGlideWidth = !confirmDelete && !fullWidth && size !== "icon"

  React.useEffect(() => {
    if (!shouldGlideWidth) return
    const el = measureRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const update = () => {
      const next = Math.ceil(el.getBoundingClientRect().width)
      setMeasuredWidth((prev) => (prev === next ? prev : next))
      if (firstMeasureRef.current) {
        firstMeasureRef.current = false
        window.requestAnimationFrame(() => setAnimateWidth(true))
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [shouldGlideWidth])

  if (confirmDelete) {
    return (
      <ConfirmDeleteButton
        size={size}
        disabled={disabled}
        ariaLabel={ariaLabel}
        onConfirm={onConfirm}
        onCancel={onCancel}
        className={className}
      >
        {children}
      </ConfirmDeleteButton>
    )
  }

  const track = (clientX: number, clientY: number) => {
    const el = btnRef.current
    if (!el || reduce) return
    const rect = el.getBoundingClientRect()
    mouseX.set(clientX - rect.left)
    mouseY.set(clientY - rect.top)
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!reduce && !disabled && !loading && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      const pulseSize = Math.max(rect.width, rect.height) * 1.85
      const x = e.clientX === 0 && e.clientY === 0 ? rect.width / 2 : e.clientX - rect.left
      const y = e.clientX === 0 && e.clientY === 0 ? rect.height / 2 : e.clientY - rect.top
      const id = ++pulseIdRef.current
      setPulses((prev) => [...prev.slice(-2), { id, x, y, size: pulseSize }])
      window.setTimeout(() => {
        setPulses((prev) => prev.filter((p) => p.id !== id))
      }, 480)
    }
    onClick?.(e)
  }

  const isDisabled = disabled || loading
  const stateKey = loading
    ? `loading:${typeof loadingLabel === "string" ? loadingLabel : "1"}`
    : success
      ? `success:${typeof successLabel === "string" ? successLabel : "1"}`
      : `idle:${typeof children === "string" || typeof children === "number" ? String(children) : "node"}`

  const innerContent = loading ? (
    <>
      <InlineSpinner />
      {size !== "icon" && (loadingLabel !== undefined ? <span>{loadingLabel}</span> : children ? <span>{children}</span> : null)}
    </>
  ) : success ? (
    <>
      <InlineCheck reduce={reduce} />
      {size !== "icon" && (successLabel !== undefined ? <span>{successLabel}</span> : children ? <span>{children}</span> : null)}
    </>
  ) : (
    <>
      {leftIcon && (
        <motion.span
          className="rg-btn__slot rg-btn__slot--left"
          animate={!reduce && hovered && !isDisabled ? { scale: 1.12 } : { scale: 1 }}
          transition={reduce ? INSTANT : POP}
          aria-hidden="true"
        >
          {leftIcon}
        </motion.span>
      )}
      {children !== undefined && children !== null && <span className="rg-btn__txt">{children}</span>}
      {rightIcon && (
        <motion.span
          className="rg-btn__slot rg-btn__slot--right"
          animate={!reduce && hovered && !isDisabled ? { x: 3 } : { x: 0 }}
          transition={reduce ? INSTANT : POP}
          aria-hidden="true"
        >
          {rightIcon}
        </motion.span>
      )}
    </>
  )

  const tapScale = size === "icon" ? 0.91 : 0.945

  return (
    <motion.button
      ref={btnRef}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-label={ariaLabel}
      onClick={handleClick}
      className={`rg-btn rg-btn--${variant} rg-btn--${size} ${fullWidth ? "rg-btn--full" : ""} ${className}`}
      data-hovered={hovered && !isDisabled ? "on" : undefined}
      data-loading={loading ? "on" : undefined}
      data-success={success && !loading ? "on" : undefined}
      animate={
        shouldGlideWidth && measuredWidth !== null && !reduce
          ? { width: measuredWidth }
          : undefined
      }
      whileTap={reduce || isDisabled ? undefined : { scale: tapScale, transition: PRESS }}
      transition={reduce || !animateWidth ? INSTANT : SWAP}
      onMouseEnter={(e) => {
        setHovered(true)
        track(e.clientX, e.clientY)
      }}
      onMouseMove={(e) => track(e.clientX, e.clientY)}
      onMouseLeave={() => setHovered(false)}
    >
      {shouldGlideWidth && (
        <span ref={measureRef} className="rg-btn__measure" aria-hidden="true">
          {innerContent}
        </span>
      )}

      {!reduce && (
        <motion.span
          className="rg-btn__spot"
          style={{ background: spotBg }}
          aria-hidden="true"
        />
      )}

      {!reduce && (
        <span className="rg-btn__pulses" aria-hidden="true">
          {pulses.map((p) => (
            <motion.span
              key={p.id}
              className="rg-btn__pulse"
              style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
              initial={{ scale: 0.08, opacity: 0.52 }}
              animate={{ scale: 1, opacity: 0 }}
              transition={{ duration: 0.46, ease: EASE_OUT }}
            />
          ))}
        </span>
      )}

      <span className={shouldGlideWidth ? "rg-btn__stage" : "rg-btn__stage rg-btn__stage--flow"}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={stateKey}
            className="rg-btn__in"
            variants={swapVariants}
            initial={reduce ? false : "enter"}
            animate="center"
            exit={reduce ? { opacity: 0, transition: INSTANT } : "exit"}
            transition={reduce ? INSTANT : SWAP}
          >
            {innerContent}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  )
}

export default Button
