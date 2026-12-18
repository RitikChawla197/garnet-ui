"use client"

import * as React from "react"
import "./compliance-seals.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ComplianceSealItem {
  id: string
  code: string
  label: string
  detail: string
}

export interface ComplianceSealsProps {
  seals?: ComplianceSealItem[]
  className?: string
}

const DEFAULT_SEALS: ComplianceSealItem[] = [
  { id: "soc2", code: "SOC 2", label: "Type II", detail: "SOC 2 Type II · Continuous telemetry control" },
  { id: "gdpr", code: "GDPR", label: "EU Ready", detail: "GDPR Art. 28 · EU residency & DPA compliant" },
  { id: "pci", code: "PCI DSS", label: "Level 1", detail: "PCI DSS v4.0 · Tokenized cardholder boundary" },
  { id: "ccpa", code: "CCPA", label: "Verified", detail: "CCPA · Zero cross-tenant training opt-out" },
]

const INSTANT = { duration: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

/**
 * Compliance Seals — Tactile circular security & privacy attestation badges with
 * animated orbital SVG ring verification and interactive scope inspection.
 */
export function ComplianceSeals({
  seals = DEFAULT_SEALS,
  className = "",
}: ComplianceSealsProps) {
  const reduced = Boolean(useReducedMotion())
  const [activeId, setActiveId] = React.useState<string>(seals[0]?.id ?? "")
  const activeSeal = seals.find((s) => s.id === activeId) ?? seals[0]

  return (
    <div className={`rg-csl ${className}`.trim()}>
      <div className="rg-csl__row" role="group" aria-label="Security & compliance attestations">
        {seals.map((seal) => {
          const on = seal.id === activeSeal?.id
          return (
            <motion.button
              key={seal.id}
              type="button"
              className="rg-csl__seal"
              data-active={on ? "on" : undefined}
              aria-pressed={on}
              onClick={() => setActiveId(seal.id)}
              whileHover={reduced ? undefined : { y: -2 }}
              whileTap={reduced ? undefined : { scale: 0.95 }}
              transition={reduced ? INSTANT : PRESS_SPRING}
            >
              <svg className="rg-csl__ring" viewBox="0 0 64 64" aria-hidden="true">
                <circle className="rg-csl__track" cx="32" cy="32" r="28" />
                <motion.circle
                  className="rg-csl__arc"
                  cx="32"
                  cy="32"
                  r="28"
                  initial={false}
                  animate={{ pathLength: on ? 1 : 0.25, opacity: on ? 1 : 0.35 }}
                  transition={reduced ? INSTANT : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <span className="rg-csl__code">{seal.code}</span>
              <span className="rg-csl__sub">{seal.label}</span>
            </motion.button>
          )
        })}
      </div>

      {activeSeal ? (
        <div className="rg-csl__readout">
          <span className="rg-csl__ok" aria-hidden="true" />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={activeSeal.id}
              className="rg-csl__detail"
              initial={reduced ? false : { y: 4, opacity: 0, filter: "blur(3px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(3px)" }}
              transition={reduced ? INSTANT : SWAP_SPRING}
            >
              {activeSeal.detail}
            </motion.span>
          </AnimatePresence>
        </div>
      ) : null}
    </div>
  )
}

export default ComplianceSeals
