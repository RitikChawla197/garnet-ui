"use client"

import * as React from "react"
import "./tool-permission.css"
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from "motion/react"

export type ScopeAccess = "read" | "write" | "exec"

export interface ToolScope {
  id: string
  label: string
  detail?: string
  access: ScopeAccess
  required?: boolean
}

export interface ToolPermissionProps {
  toolName: string
  description: string
  scopes: ToolScope[]
  onAllow?: (grantedScopeIds: string[], duration: "once" | "session") => void
  onDeny?: () => void
  className?: string
}

const INSTANT: Transition = { duration: 0 }
const SWAP: Transition = { type: "spring", duration: 0.42, bounce: 0.14 }
// fast bounceless spring so the hover bar tracks under the cursor immediately
const TRACK: Transition = { type: "spring", duration: 0.18, bounce: 0 }
const PRESS: Transition = { type: "spring", stiffness: 520, damping: 18, mass: 0.5 }

const swapVariants: Variants = {
  enter: { y: 6, opacity: 0, filter: "blur(4px)" },
  center: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: { y: -6, opacity: 0, filter: "blur(4px)" },
}

export function ToolPermission({
  toolName,
  description,
  scopes,
  onAllow,
  onDeny,
  className = "",
}: ToolPermissionProps) {
  const [selected, setSelected] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(scopes.map((s) => [s.id, true])),
  )
  const [duration, setDuration] = React.useState<"once" | "session">("once")
  const [decision, setDecision] = React.useState<"pending" | "allowed" | "denied">("pending")
  const [hoverBox, setHoverBox] = React.useState<{ y: number; h: number } | null>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const uid = React.useId()
  const reduce = !!useReducedMotion()
  const swap = reduce ? INSTANT : SWAP

  const toggleScope = (scope: ToolScope) => {
    if (scope.required || decision !== "pending") return
    setSelected((prev) => ({ ...prev, [scope.id]: !prev[scope.id] }))
  }

  const grantedIds = scopes.filter((s) => selected[s.id]).map((s) => s.id)

  const handleAllow = () => {
    setDecision("allowed")
    setHoverBox(null)
    onAllow?.(grantedIds, duration)
  }

  const handleDeny = () => {
    setDecision("denied")
    setHoverBox(null)
    onDeny?.()
  }

  const trackRow = (el: HTMLButtonElement) => {
    if (!listRef.current || decision !== "pending") return
    setHoverBox({ y: el.offsetTop, h: el.offsetHeight })
  }

  return (
    <div
      data-slot="tool-permission"
      className={`rg-perm rg-perm--${decision} ${className}`}
      data-decision={decision}
      role="region"
      aria-label={`Tool permission request for ${toolName}`}
    >
      <div className="rg-perm__head">
        <span className="rg-perm__tool">{toolName}</span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={decision === "pending" ? `${grantedIds.length}` : decision}
            className="rg-perm__badge"
            variants={swapVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={swap}
          >
            {decision === "pending"
              ? `${grantedIds.length}/${scopes.length} scopes`
              : decision === "allowed"
                ? "Allowed"
                : "Denied"}
          </motion.span>
        </AnimatePresence>
      </div>

      <p className="rg-perm__desc">{description}</p>

      <ul
        ref={listRef}
        className="rg-perm__scopes"
        onMouseLeave={() => setHoverBox(null)}
      >
        {hoverBox && decision === "pending" && (
          <motion.div
            aria-hidden="true"
            className="rg-perm__hover"
            initial={false}
            animate={{ y: hoverBox.y, height: hoverBox.h, opacity: 1 }}
            transition={reduce ? INSTANT : TRACK}
          />
        )}

        {scopes.map((scope) => {
          const on = Boolean(selected[scope.id])
          return (
            <li key={scope.id} className="rg-perm__row">
              <button
                type="button"
                className="rg-perm__scope"
                data-on={on}
                disabled={scope.required || decision !== "pending"}
                onMouseEnter={(e) => trackRow(e.currentTarget)}
                onFocus={(e) => trackRow(e.currentTarget)}
                onClick={() => toggleScope(scope)}
                aria-pressed={on}
              >
                <span className="rg-perm__check" aria-hidden="true">
                  {on && (
                    <svg viewBox="0 0 12 12" width="10" height="10" fill="none">
                      <motion.path
                        d="M2.5 6.2 5 8.7 9.5 3.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={reduce ? INSTANT : { duration: 0.22 }}
                      />
                    </svg>
                  )}
                </span>
                <span className="rg-perm__scope-label">{scope.label}</span>
                <span className={`rg-perm__access rg-perm__access--${scope.access}`}>
                  {scope.access}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <AnimatePresence mode="wait" initial={false}>
        {decision === "pending" ? (
          <motion.div
            key="controls"
            className="rg-perm__foot"
            variants={swapVariants}
            initial={reduce ? false : "enter"}
            animate="center"
            exit="exit"
            transition={swap}
          >
            <div className="rg-perm__dur" role="radiogroup" aria-label="Grant duration">
              {(["once", "session"] as const).map((d) => {
                const active = duration === d
                return (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className="rg-perm__dur-btn"
                    onClick={() => setDuration(d)}
                  >
                    {active && (
                      <motion.span
                        layoutId={`perm-dur-${uid}`}
                        className="rg-perm__dur-pill"
                        transition={reduce ? INSTANT : TRACK}
                      />
                    )}
                    <span className="rg-perm__dur-label">{d}</span>
                  </button>
                )
              })}
            </div>

            <div className="rg-perm__actions">
              <motion.button
                type="button"
                className="rg-perm__btn"
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={PRESS}
                onClick={handleDeny}
              >
                Deny
              </motion.button>
              <motion.button
                type="button"
                className="rg-perm__btn rg-perm__btn--allow"
                disabled={grantedIds.length === 0}
                whileTap={reduce || grantedIds.length === 0 ? undefined : { scale: 0.95 }}
                transition={PRESS}
                onClick={handleAllow}
              >
                Allow ({grantedIds.length})
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="status"
            className="rg-perm__result"
            variants={swapVariants}
            initial={reduce ? false : "enter"}
            animate="center"
            transition={swap}
          >
            {decision === "allowed"
              ? `Granted ${grantedIds.length} scope${grantedIds.length === 1 ? "" : "s"} (${duration}).`
              : "Tool access denied."}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ToolPermission
