"use client"

import * as React from "react"
import "./cron-schedule-builder.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type CronFrequency = "hourly" | "daily" | "weekly" | "monthly" | "custom"

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

/** Expands one cron field into the set of values it matches. */
function expand(field: string, min: number, max: number): number[] {
  const out = new Set<number>()
  for (const part of field.split(",")) {
    const [spec, stepRaw] = part.split("/")
    const step = stepRaw ? Number(stepRaw) : 1
    if (!Number.isFinite(step) || step < 1) continue
    let lo = min
    let hi = max
    if (spec !== "*" && spec !== "") {
      if (spec.includes("-")) {
        const [a, b] = spec.split("-").map(Number)
        if (Number.isFinite(a) && Number.isFinite(b)) {
          lo = a
          hi = b
        }
      } else {
        const n = Number(spec)
        if (!Number.isFinite(n)) continue
        lo = n
        hi = stepRaw ? max : n
      }
    }
    for (let v = lo; v <= hi; v += step) {
      if (v >= min && v <= max) out.add(v)
    }
  }
  return [...out].sort((a, b) => a - b)
}

export interface CronParts {
  minute: string
  hour: string
  dom: string
  month: string
  dow: string
}

export function parseCron(cron: string): CronParts {
  const p = cron.trim().split(/\s+/)
  return {
    minute: p[0] ?? "*",
    hour: p[1] ?? "*",
    dom: p[2] ?? "*",
    month: p[3] ?? "*",
    dow: p[4] ?? "*",
  }
}

export function formatCron(p: CronParts) {
  return `${p.minute} ${p.hour} ${p.dom} ${p.month} ${p.dow}`
}

/**
 * Next run times after `from`. Steps a day at a time and only then expands the
 * hour and minute fields, so a monthly or yearly schedule is as cheap as an
 * hourly one and still returns a full set.
 */
export function nextRuns(cron: string, from: Date, count = 4, capDays = 420): Date[] {
  const p = parseCron(cron)
  let mins: number[], hrs: number[], doms: number[], months: number[], dows: number[]
  try {
    mins = expand(p.minute, 0, 59)
    hrs = expand(p.hour, 0, 23)
    doms = expand(p.dom, 1, 31)
    months = expand(p.month, 1, 12)
    dows = expand(p.dow, 0, 6)
  } catch {
    return []
  }
  if (!mins.length || !hrs.length || !months.length || !doms.length || !dows.length) return []

  const domRestricted = p.dom !== "*"
  const dowRestricted = p.dow !== "*"

  const after = new Date(from.getTime())
  after.setSeconds(0, 0)
  after.setMinutes(after.getMinutes() + 1)

  const out: Date[] = []
  for (let i = 0; i < capDays && out.length < count; i++) {
    const day = new Date(after.getFullYear(), after.getMonth(), after.getDate() + i)
    if (!months.includes(day.getMonth() + 1)) continue
    const okDom = doms.includes(day.getDate())
    const okDow = dows.includes(day.getDay())
    // cron's quirk: when both day fields are restricted, either one matching is enough
    if (!(domRestricted && dowRestricted ? okDom || okDow : okDom && okDow)) continue

    for (const h of hrs) {
      for (const m of mins) {
        const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m, 0, 0)
        if (at.getTime() < after.getTime()) continue
        out.push(at)
        if (out.length >= count) break
      }
      if (out.length >= count) break
    }
  }
  return out
}

export interface NextRunsListProps {
  cron: string
  count?: number
  timezone?: string
  /** How far ahead to look. A schedule with no run inside it is reported as such. */
  capDays?: number
  className?: string
}

export function NextRunsList({
  cron,
  count = 4,
  timezone,
  capDays = 420,
  className = "",
}: NextRunsListProps) {
  // computed after mount so server and client markup agree
  const [now, setNow] = React.useState<Date | null>(null)
  React.useEffect(() => setNow(new Date()), [cron])

  const runs = React.useMemo(
    () => (now ? nextRuns(cron, now, count, capDays) : []),
    [cron, now, count, capDays],
  )

  const fmt = React.useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        ...(timezone ? { timeZone: timezone } : {}),
      }),
    [timezone],
  )

  return (
    <div className={`rg-cron__runs ${className}`.trim()}>
      <span className="rg-cron__runs-key">
        Next {count} runs{timezone ? ` · ${timezone}` : ""}
      </span>
      <ol className="rg-cron__runs-list">
        {!now && <li className="rg-cron__run rg-cron__run--ghost">calculating…</li>}
        {now && runs.length === 0 && (
          <li className="rg-cron__run rg-cron__run--ghost">no runs in the next {capDays} days</li>
        )}
        {runs.map((r, i) => (
          <motion.li
            key={r.getTime()}
            className="rg-cron__run"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: i * 0.035 }}
          >
            {fmt.format(r)}
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

export interface CronBuilderProps {
  /** A five-field cron expression. Omit onChange to keep state inside. */
  value?: string
  onChange?: (cron: string) => void
  timezone?: string
  className?: string
}

export function CronBuilder({ value, onChange, timezone, className = "" }: CronBuilderProps) {
  const reduce = Boolean(useReducedMotion())
  const [inner, setInner] = React.useState(value ?? "0 9 * * 1-5")
  const cron = onChange ? (value ?? "0 9 * * 1-5") : inner
  const setCron = (next: string) => (onChange ? onChange(next) : setInner(next))

  const p = parseCron(cron)
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const freq: CronFrequency = React.useMemo(() => {
    if (p.dom === "*" && p.month === "*" && p.dow === "*") {
      return p.hour === "*" ? "hourly" : "daily"
    }
    if (p.dom === "*" && p.month === "*" && p.dow !== "*") return "weekly"
    if (p.dom !== "*" && p.month === "*" && p.dow === "*") return "monthly"
    return "custom"
  }, [p.dom, p.month, p.dow, p.hour])

  const minute = Number(p.minute.split(/[,/-]/)[0]) || 0
  const hour = Number(p.hour.split(/[,/-]/)[0]) || 0
  const dayOfMonth = Number(p.dom.split(/[,/-]/)[0]) || 1
  const weekdays = React.useMemo(() => expand(p.dow === "*" ? "1-5" : p.dow, 0, 6), [p.dow])

  const apply = (next: Partial<CronParts>) => setCron(formatCron({ ...p, ...next }))

  const setFreq = (f: CronFrequency) => {
    if (f === "hourly") setCron(`${minute} * * * *`)
    else if (f === "daily") setCron(`${minute} ${hour} * * *`)
    else if (f === "weekly") setCron(`${minute} ${hour} * * ${weekdays.join(",") || "1"}`)
    else if (f === "monthly") setCron(`${minute} ${hour} ${dayOfMonth} * *`)
  }

  const toggleDow = (d: number) => {
    const set = new Set(weekdays)
    if (set.has(d)) set.delete(d)
    else set.add(d)
    const list = [...set].sort((a, b) => a - b)
    apply({ dow: list.length ? list.join(",") : "*", dom: "*", month: "*" })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cron)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className={`rg-cron ${className}`.trim()}>
      <div className="rg-cron__freqs" role="tablist" aria-label="Frequency">
        {(["hourly", "daily", "weekly", "monthly"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={freq === f}
            className="rg-cron__freq"
            data-on={freq === f ? "true" : "false"}
            onClick={() => setFreq(f)}
          >
            {f}
          </button>
        ))}
        {freq === "custom" && (
          <span className="rg-cron__freq" data-on="true">
            custom
          </span>
        )}
      </div>

      <div className="rg-cron__controls">
        {freq !== "hourly" && (
          <label className="rg-cron__ctl">
            <span className="rg-cron__ctl-key">Hour</span>
            <input
              className="rg-cron__num"
              type="number"
              min={0}
              max={23}
              value={hour}
              onChange={(e) => apply({ hour: String(Math.min(23, Math.max(0, Number(e.target.value) || 0))) })}
            />
          </label>
        )}

        <label className="rg-cron__ctl">
          <span className="rg-cron__ctl-key">Minute</span>
          <input
            className="rg-cron__num"
            type="number"
            min={0}
            max={59}
            value={minute}
            onChange={(e) => apply({ minute: String(Math.min(59, Math.max(0, Number(e.target.value) || 0))) })}
          />
        </label>

        {freq === "monthly" && (
          <label className="rg-cron__ctl">
            <span className="rg-cron__ctl-key">Day</span>
            <input
              className="rg-cron__num"
              type="number"
              min={1}
              max={31}
              value={dayOfMonth}
              onChange={(e) => apply({ dom: String(Math.min(31, Math.max(1, Number(e.target.value) || 1))) })}
            />
          </label>
        )}
      </div>

      <AnimatePresence initial={false}>
        {freq === "weekly" && (
          <motion.div
            className="rg-cron__dows"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 380, damping: 34 }}
          >
            {DOW.map((d, i) => (
              <button
                key={d}
                type="button"
                className="rg-cron__dow"
                data-on={weekdays.includes(i) ? "true" : "false"}
                onClick={() => toggleDow(i)}
                aria-pressed={weekdays.includes(i)}
              >
                {d}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rg-cron__expr">
        <input
          className="rg-cron__input"
          value={cron}
          spellCheck={false}
          onChange={(e) => setCron(e.target.value)}
          aria-label="Cron expression"
        />
        <button type="button" className="rg-cron__copy" data-copied={copied ? "true" : "false"} onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <NextRunsList cron={cron} timezone={timezone} />
    </div>
  )
}

export default CronBuilder
