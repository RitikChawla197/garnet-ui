"use client"

import * as React from "react"
import "./api-response-explorer.css"
import { motion, AnimatePresence, useReducedMotion } from "motion/react"

export interface ApiTimingPhase {
  label: string
  ms: number
}

export interface ApiResponsePayload {
  status: number
  statusText: string
  durationMs: number
  sizeLabel: string
  headers: Record<string, string>
  body: Record<string, unknown>
  timing: ApiTimingPhase[]
}

export interface ApiResponseExplorerProps {
  response?: ApiResponsePayload
  className?: string
}

const PRESETS: Record<"200" | "429" | "500", ApiResponsePayload> = {
  "200": {
    status: 200,
    statusText: "OK",
    durationMs: 42,
    sizeLabel: "1.4 KB",
    headers: {
      "content-type": "application/json",
      "x-edge-region": "iad-01",
      "cache-control": "private, max-age=0",
    },
    body: {
      id: "run_98x",
      ok: true,
      tokens: 384,
      region: "iad-01",
    },
    timing: [
      { label: "DNS", ms: 4 },
      { label: "TLS", ms: 9 },
      { label: "TTFB", ms: 21 },
      { label: "Read", ms: 8 },
    ],
  },
  "429": {
    status: 429,
    statusText: "Too Many Requests",
    durationMs: 18,
    sizeLabel: "320 B",
    headers: {
      "retry-after": "12",
      "x-ratelimit-remaining": "0",
      "content-type": "application/json",
    },
    body: {
      error: "rate_limited",
      retryAfterSec: 12,
      quota: "100/min",
    },
    timing: [
      { label: "DNS", ms: 3 },
      { label: "TLS", ms: 6 },
      { label: "TTFB", ms: 7 },
      { label: "Read", ms: 2 },
    ],
  },
  "500": {
    status: 500,
    statusText: "Upstream Error",
    durationMs: 114,
    sizeLabel: "412 B",
    headers: {
      "x-trace-id": "tr_08fa2",
      "content-type": "application/json",
    },
    body: {
      error: "gateway_timeout",
      traceId: "tr_08fa2",
      recoverable: true,
    },
    timing: [
      { label: "DNS", ms: 4 },
      { label: "TLS", ms: 8 },
      { label: "TTFB", ms: 96 },
      { label: "Read", ms: 6 },
    ],
  },
}

/**
 * API Response Explorer — Compact HTTP inspector for response status, headers,
 * collapsible JSON body values, and phase-by-phase timing waterfall.
 */
export function ApiResponseExplorer({
  response: controlledResponse,
  className = "",
}: ApiResponseExplorerProps) {
  const reduced = Boolean(useReducedMotion())
  const [presetKey, setPresetKey] = React.useState<"200" | "429" | "500">("200")
  const [tab, setTab] = React.useState<"body" | "headers" | "timing">("body")
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null)

  const res = controlledResponse ?? PRESETS[presetKey]
  const tone = res.status < 300 ? "ok" : res.status < 500 ? "warn" : "err"
  const totalTiming = Math.max(1, res.timing.reduce((s, t) => s + t.ms, 0))

  const copyVal = (key: string, val: unknown) => {
    setCopiedKey(key)
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(String(val)).catch(() => {})
    }
    window.setTimeout(() => setCopiedKey((p) => (p === key ? null : p)), 1000)
  }

  return (
    <div className={`rg-are ${className}`.trim()}>
      <div className="rg-are__head">
        <span className="rg-are__status" data-tone={tone}>
          {res.status} {res.statusText}
        </span>
        <span className="rg-are__meta">
          {res.durationMs}ms · {res.sizeLabel}
        </span>
      </div>

      <div className="rg-are__tabs" role="tablist" aria-label="Response sections">
        {(["body", "headers", "timing"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            data-active={tab === t ? "on" : undefined}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}

        {controlledResponse === undefined ? (
          <div className="rg-are__presets">
            {(["200", "429", "500"] as const).map((code) => (
              <button
                key={code}
                type="button"
                data-active={presetKey === code ? "on" : undefined}
                onClick={() => setPresetKey(code)}
              >
                {code}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${presetKey}-${tab}`}
          className="rg-are__panel"
          initial={reduced ? undefined : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduced ? 0 : 0.16 }}
        >
          {tab === "body"
            ? Object.entries(res.body).map(([k, v]) => (
                <div key={k} className="rg-are__kv">
                  <span className="rg-are__k">{k}</span>
                  <span className="rg-are__v">{JSON.stringify(v)}</span>
                  <button
                    type="button"
                    className="rg-are__copy"
                    onClick={() => copyVal(k, v)}
                  >
                    {copiedKey === k ? "Copied" : "Copy"}
                  </button>
                </div>
              ))
            : null}

          {tab === "headers"
            ? Object.entries(res.headers).map(([k, v]) => (
                <div key={k} className="rg-are__kv">
                  <span className="rg-are__k">{k}</span>
                  <span className="rg-are__v">{v}</span>
                </div>
              ))
            : null}

          {tab === "timing"
            ? res.timing.map((p) => {
                const pct = Math.max(8, Math.round((p.ms / totalTiming) * 100))
                return (
                  <div key={p.label} className="rg-are__trow">
                    <span className="rg-are__k">{p.label}</span>
                    <span className="rg-are__bar-track">
                      <span className="rg-are__bar-fill" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="rg-are__v">{p.ms}ms</span>
                  </div>
                )
              })
            : null}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default ApiResponseExplorer
