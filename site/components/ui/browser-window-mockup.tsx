"use client"

import * as React from "react"
import "./browser-window-mockup.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface MockupKpi {
  label: string
  value: string
  delta: string
}

export interface MockupRow {
  name: string
  status: string
  metric: string
}

export interface BrowserWindowMockupProps {
  url?: string
  title?: string
  tabs?: string[]
  kpis?: MockupKpi[]
  rows?: MockupRow[]
  children?: React.ReactNode
  className?: string
}

const DEFAULT_KPIS: MockupKpi[] = [
  { label: "Agents Active", value: "248", delta: "+18%" },
  { label: "Success Rate", value: "99.4%", delta: "+0.8%" },
  { label: "Avg Latency", value: "142ms", delta: "-12ms" },
]

const TAB_SERIES: Record<string, { bars: number[]; rows: MockupRow[] }> = {
  Overview: {
    bars: [34, 48, 42, 66, 58, 79, 72, 92],
    rows: [
      { name: "support-triage-v3", status: "Live", metric: "1.4k/hr" },
      { name: "lead-qualifier-pro", status: "Live", metric: "820/hr" },
    ],
  },
  Agents: {
    bars: [52, 64, 70, 62, 84, 78, 90, 96],
    rows: [
      { name: "billing-reconciler", status: "Sync", metric: "0.4ms" },
      { name: "doc-router-edge", status: "Live", metric: "99.9%" },
    ],
  },
  Audit: {
    bars: [28, 36, 44, 38, 48, 54, 62, 68],
    rows: [
      { name: "policy-pii-check", status: "Pass", metric: "0 leaks" },
      { name: "schema-validator", status: "Pass", metric: "100%" },
    ],
  },
}

const INSTANT = { duration: 0 } as const
const TRACK_SPRING = { type: "spring", duration: 0.18, bounce: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const

/**
 * Browser Window Mockup — Specular macOS app shell with URL bar and composable
 * SaaS workspace preview (KPI cards, animated telemetry bars, and activity rows).
 */
export function BrowserWindowMockup({
  url = "app.solaris.ai/workspace",
  title = "Dashboard Preview",
  tabs = ["Overview", "Agents", "Audit"],
  kpis = DEFAULT_KPIS,
  rows,
  children,
  className = "",
}: BrowserWindowMockupProps) {
  const reduced = Boolean(useReducedMotion())
  const id = React.useId()
  const [activeTab, setActiveTab] = React.useState(tabs[0] ?? "Overview")
  const view = TAB_SERIES[activeTab] ?? TAB_SERIES.Overview
  const activeRows = rows ?? view.rows

  return (
    <LayoutGroup id={`rg-bwm-${id}`}>
      <div className={`rg-bwm ${className}`.trim()} aria-label={title}>
        <div className="rg-bwm__chrome">
          <div className="rg-bwm__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="rg-bwm__url">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M3.5 5.2V4a2.5 2.5 0 0 1 5 0v1.2M2.8 5.2h6.4c.44 0 .8.36.8.8v3.2a.8.8 0 0 1-.8.8H2.8a.8.8 0 0 1-.8-.8V6c0-.44.36-.8.8-.8Z"
                stroke="currentColor"
                strokeWidth="1.15"
              />
            </svg>
            <span>{url}</span>
          </div>
          {!children ? (
            <div className="rg-bwm__tabs" role="tablist" aria-label="Mockup view">
              {tabs.map((tab) => {
                const on = activeTab === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    className="rg-bwm__tab"
                    data-active={on ? "on" : undefined}
                    onClick={() => setActiveTab(tab)}
                  >
                    {on ? (
                      <motion.span
                        layoutId={`${id}-bwm-pill`}
                        transition={reduced ? INSTANT : TRACK_SPRING}
                        className="rg-bwm__tab-bg"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="rg-bwm__tab-lbl">{tab}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <span className="rg-bwm__tag">{title}</span>
          )}
        </div>

        <div className="rg-bwm__body">
          {children ? (
            children
          ) : (
            <>
              <div className="rg-bwm__kpis">
                {kpis.slice(0, 3).map((kpi) => (
                  <div key={kpi.label} className="rg-bwm__kpi">
                    <span className="rg-bwm__kpi-lbl">{kpi.label}</span>
                    <div className="rg-bwm__kpi-row">
                      <strong className="rg-bwm__kpi-val">{kpi.value}</strong>
                      <span className="rg-bwm__kpi-delta">{kpi.delta}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rg-bwm__split">
                <div className="rg-bwm__chart" aria-hidden="true">
                  {view.bars.map((pct, i) => (
                    <motion.span
                      key={`${activeTab}-${i}`}
                      className="rg-bwm__bar"
                      initial={reduced ? { scaleY: pct / 100 } : { scaleY: 0.15, opacity: 0.4 }}
                      animate={{ scaleY: pct / 100, opacity: 1 }}
                      transition={
                        reduced
                          ? INSTANT
                          : { ...SWAP_SPRING, delay: i * 0.025 }
                      }
                    />
                  ))}
                </div>

                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={activeTab}
                    className="rg-bwm__rows"
                    initial={reduced ? false : { y: 4, opacity: 0, filter: "blur(3px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={reduced ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(3px)" }}
                    transition={reduced ? INSTANT : SWAP_SPRING}
                  >
                    {activeRows.map((row) => (
                      <div key={row.name} className="rg-bwm__row">
                        <span className="rg-bwm__row-dot" aria-hidden="true" />
                        <span className="rg-bwm__row-name">{row.name}</span>
                        <span className="rg-bwm__row-stat">{row.status}</span>
                        <span className="rg-bwm__row-val">{row.metric}</span>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </>
          )}
        </div>
      </div>
    </LayoutGroup>
  )
}

export default BrowserWindowMockup
