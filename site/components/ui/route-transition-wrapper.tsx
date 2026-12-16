"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import "./route-transition-wrapper.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface RouteViewItem {
  key: string
  label: string
  title: string
  summary: string
  badge?: string
}

export interface RouteTransitionWrapperProps {
  /** Controlled route key when wrapping arbitrary children. */
  routeKey?: string
  children?: React.ReactNode
  /** Optional built-in route views with integrated View Transitions + Motion switcher. */
  routes?: RouteViewItem[]
  /** Use native document.startViewTransition when supported. Defaults to true. */
  preferViewTransitions?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const SWAP_EASE = [0.22, 1, 0.36, 1] as const

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> }
}

/**
 * Route Transition Wrapper — Uses the native View Transitions API when
 * available, falling back automatically to Motion blur-to-focus transitions.
 */
export function RouteTransitionWrapper({
  routeKey,
  children,
  routes,
  preferViewTransitions = true,
  className = "",
}: RouteTransitionWrapperProps) {
  const reduced = Boolean(useReducedMotion())
  const [activeKey, setActiveKey] = React.useState(routes?.[0]?.key ?? routeKey ?? "")
  const [supportsVT, setSupportsVT] = React.useState(false)

  React.useEffect(() => {
    setSupportsVT(
      typeof document !== "undefined" &&
        typeof (document as DocumentWithVT).startViewTransition === "function",
    )
  }, [])

  const currentKey = routeKey ?? activeKey
  const activeRoute = routes?.find((r) => r.key === currentKey) ?? routes?.[0]
  const usingVT = preferViewTransitions && supportsVT && !reduced

  const navigate = (nextKey: string) => {
    if (nextKey === currentKey) return
    const doc = document as DocumentWithVT
    if (usingVT && doc.startViewTransition) {
      doc.startViewTransition(() => {
        flushSync(() => {
          setActiveKey(nextKey)
        })
      })
      return
    }
    setActiveKey(nextKey)
  }

  return (
    <div className={`rg-rtw ${className}`.trim()}>
      {routes?.length ? (
        <div className="rg-rtw__bar">
          <nav className="rg-rtw__nav" aria-label="Simulated routes">
            {routes.map((r) => {
              const on = r.key === activeRoute?.key
              return (
                <button
                  key={r.key}
                  type="button"
                  aria-current={on ? "page" : undefined}
                  className="rg-rtw__tab"
                  data-active={on ? "on" : undefined}
                  onClick={() => navigate(r.key)}
                >
                  {r.label}
                </button>
              )
            })}
          </nav>
          <span className="rg-rtw__engine">
            {reduced ? "Reduced motion" : usingVT ? "View Transitions" : "Motion fallback"}
          </span>
        </div>
      ) : null}

      <div className="rg-rtw__viewport">
        {usingVT && routes?.length && activeRoute ? (
          <div className="rg-rtw__view" style={{ viewTransitionName: "rg-rtw-panel" }}>
            <div className="rg-rtw__view-head">
              <h3 className="rg-rtw__title">{activeRoute.title}</h3>
              {activeRoute.badge ? <span className="rg-rtw__badge">{activeRoute.badge}</span> : null}
            </div>
            <p className="rg-rtw__summary">{activeRoute.summary}</p>
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentKey}
              className="rg-rtw__view"
              initial={reduced ? false : { opacity: 0, y: 8, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(5px)" }}
              transition={reduced ? INSTANT : { duration: 0.22, ease: SWAP_EASE }}
            >
              {activeRoute ? (
                <>
                  <div className="rg-rtw__view-head">
                    <h3 className="rg-rtw__title">{activeRoute.title}</h3>
                    {activeRoute.badge ? <span className="rg-rtw__badge">{activeRoute.badge}</span> : null}
                  </div>
                  <p className="rg-rtw__summary">{activeRoute.summary}</p>
                </>
              ) : (
                children
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export default RouteTransitionWrapper
