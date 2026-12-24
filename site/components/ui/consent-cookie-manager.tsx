"use client"

import * as React from "react"
import "./consent-cookie-manager.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ConsentCategory {
  id: string
  label: string
  description: string
  required?: boolean
  /**
   * @deprecated Ignored, on purpose. A pre-ticked box is not consent:
   * CJEU C-673/17 (Planet49) held that consent must be a positive act,
   * so an optional category always starts off. Kept in the type so
   * existing call sites still compile.
   */
  defaultEnabled?: boolean
}

export interface ConsentAuditEntry {
  id: string
  timestamp: string
  policyVersion: string
  action: string
  granted: string[]
}

export interface ConsentCookieManagerProps {
  policyVersion?: string
  categories: ConsentCategory[]
  storageKey?: string
  initialAudit?: ConsentAuditEntry[]
  onSave?: (consent: Record<string, boolean>, entry: ConsentAuditEntry) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.12 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

function formatClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0")
  const mm = String(date.getMinutes()).padStart(2, "0")
  const ss = String(date.getSeconds()).padStart(2, "0")
  return `${hh}:${mm}:${ss}`
}

export function ConsentCookieManager({
  policyVersion = "v2.4",
  categories,
  storageKey,
  initialAudit,
  onSave,
  className = "",
}: ConsentCookieManagerProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()

  const buildInitialMap = React.useCallback(() => {
    const next: Record<string, boolean> = {}
    for (const c of categories) {
      /* required only - see the note on defaultEnabled. Anything the
         user has not actively turned on starts off. */
      next[c.id] = Boolean(c.required)
    }
    return next
  }, [categories])

  const [consent, setConsent] = React.useState<Record<string, boolean>>(buildInitialMap)
  const [view, setView] = React.useState<"prefs" | "audit">("prefs")
  const [audit, setAudit] = React.useState<ConsentAuditEntry[]>(
    initialAudit ?? [
      {
        id: "rec-94f2",
        timestamp: "09:14:02",
        policyVersion,
        action: "Initial seed",
        granted: categories.filter((c) => c.required).map((c) => c.id),
      },
    ],
  )
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw) as { consent?: Record<string, boolean>; audit?: ConsentAuditEntry[] }
      if (parsed.consent) setConsent(parsed.consent)
      if (Array.isArray(parsed.audit) && parsed.audit.length > 0) setAudit(parsed.audit)
    } catch {
      // Ignore storage read errors cleanly
    }
  }, [storageKey])

  const commit = (nextMap: Record<string, boolean>, actionLabel: string) => {
    const grantedIds = categories.filter((c) => c.required || nextMap[c.id]).map((c) => c.id)
    const entry: ConsentAuditEntry = {
      id: `rec-${Math.random().toString(16).slice(2, 6)}`,
      timestamp: formatClock(new Date()),
      policyVersion,
      action: actionLabel,
      granted: grantedIds,
    }
    const nextAudit = [entry, ...audit].slice(0, 6)
    setConsent(nextMap)
    setAudit(nextAudit)
    setSavedNotice(`Saved ${entry.id}`)

    if (storageKey && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ consent: nextMap, audit: nextAudit }))
      } catch {
        // Ignore storage write errors cleanly
      }
    }
    onSave?.(nextMap, entry)
  }

  const toggleCategory = (cat: ConsentCategory) => {
    if (cat.required) return
    setSavedNotice(null)
    setConsent((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }))
  }

  const acceptAll = () => {
    const next: Record<string, boolean> = {}
    for (const c of categories) next[c.id] = true
    commit(next, "Accepted all")
  }

  const rejectOptional = () => {
    const next: Record<string, boolean> = {}
    for (const c of categories) next[c.id] = Boolean(c.required)
    commit(next, "Rejected optional")
  }

  return (
    <div className={`rg-ccm ${className}`}>
      <div className="rg-ccm__head">
        <div className="rg-ccm__title-wrap">
          <span className="rg-ccm__shield" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none">
              <path
                d="M8 1.8 L13 3.8 V7.7 C13 11 10.8 13.4 8 14.3 C5.2 13.4 3 11 3 7.7 V3.8 Z"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="rg-ccm__title">Privacy Preferences</span>
          <span className="rg-ccm__ver">{policyVersion}</span>
        </div>

        <div className="rg-ccm__seg" role="tablist" aria-label="Consent manager views">
          {(["prefs", "audit"] as const).map((tab) => {
            const active = view === tab
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                className="rg-ccm__seg-btn"
                data-active={active ? "on" : undefined}
                onClick={() => setView(tab)}
              >
                {active && (
                  <motion.span
                    layoutId={`rg-ccm-tab-${scopeId}`}
                    className="rg-ccm__seg-bg"
                    transition={reduce ? INSTANT : TRACK}
                    aria-hidden="true"
                  />
                )}
                <span className="rg-ccm__seg-label">
                  {tab === "prefs" ? "Controls" : `Audit (${audit.length})`}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        {view === "prefs" ? (
          <motion.div
            key="prefs"
            className="rg-ccm__list"
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {categories.map((cat) => {
              const checked = Boolean(cat.required || consent[cat.id])
              return (
                <div key={cat.id} className="rg-ccm__row">
                  <div className="rg-ccm__meta">
                    <div className="rg-ccm__label-line">
                      <span className="rg-ccm__label">{cat.label}</span>
                      {cat.required && <span className="rg-ccm__lock">Required</span>}
                    </div>
                    <span className="rg-ccm__desc">{cat.description}</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={`${cat.label} cookies`}
                    disabled={cat.required}
                    className="rg-ccm__switch"
                    data-on={checked ? "on" : undefined}
                    onClick={() => toggleCategory(cat)}
                  >
                    <motion.span
                      className="rg-ccm__thumb"
                      layout
                      transition={reduce ? INSTANT : TRACK}
                    />
                  </button>
                </div>
              )
            })}
          </motion.div>
        ) : (
          <motion.div
            key="audit"
            className="rg-ccm__audit"
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {audit.slice(0, 3).map((entry) => (
              <div key={entry.id} className="rg-ccm__audit-row">
                <div className="rg-ccm__audit-left">
                  <span className="rg-ccm__audit-act">{entry.action}</span>
                  <span className="rg-ccm__audit-cats">
                    {entry.granted.join(", ") || "none"} · {entry.policyVersion}
                  </span>
                </div>
                <div className="rg-ccm__audit-right">
                  <span className="rg-ccm__audit-id">{entry.id}</span>
                  <span className="rg-ccm__audit-time">{entry.timestamp}</span>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rg-ccm__foot">
        <span className="rg-ccm__status">
          {savedNotice ?? `${categories.filter((c) => c.required || consent[c.id]).length}/${categories.length} enabled`}
        </span>
        <div className="rg-ccm__actions">
          <motion.button
            type="button"
            className="rg-ccm__btn rg-ccm__btn--equal"
            onClick={rejectOptional}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={PRESS}
          >
            Reject optional
          </motion.button>
          <motion.button
            type="button"
            className="rg-ccm__btn rg-ccm__btn--ghost"
            onClick={() => commit({ ...consent }, "Saved custom")}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={PRESS}
          >
            Save
          </motion.button>
          <motion.button
            type="button"
            className="rg-ccm__btn rg-ccm__btn--equal"
            onClick={acceptAll}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={PRESS}
          >
            Accept all
          </motion.button>
        </div>
      </div>
    </div>
  )
}
