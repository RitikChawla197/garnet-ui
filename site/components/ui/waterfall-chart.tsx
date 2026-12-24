"use client"

import * as React from "react"
import { layoutWaterfall, type WaterfallStep } from "@/lib/waterfall"
import "./waterfall-chart.css"

export type { WaterfallStep, WaterfallBar } from "@/lib/waterfall"

export interface WaterfallChartProps {
  steps?: WaterfallStep[]
  title?: string
  locale?: string
  /** Prefix for every figure, e.g. "$". */
  unit?: string
  height?: number
  className?: string
}

const SAMPLE: WaterfallStep[] = [
  { label: "Opening ARR", value: 1_840_000, total: true },
  { label: "New business", value: 412_000 },
  { label: "Expansion", value: 196_000 },
  { label: "Contraction", value: -88_000 },
  { label: "Churn", value: -214_000 },
  { label: "Closing ARR", value: 2_146_000, total: true },
]

function useInView<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = React.useRef<T | null>(null)
  const [shown, setShown] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (e) => {
        if (e[0]?.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: "-30px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, shown]
}

export function WaterfallChart({
  steps = SAMPLE,
  title,
  locale,
  unit = "",
  height = 250,
  className = "",
}: WaterfallChartProps) {
  const [ref, shown] = useInView<HTMLDivElement>()
  const nf = React.useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
    [locale],
  )

  const bars = React.useMemo(() => layoutWaterfall(steps), [steps])
  const lo = Math.min(0, ...bars.map((b) => Math.min(b.start, b.end)))
  const hi = Math.max(0, ...bars.map((b) => Math.max(b.start, b.end)))
  const span = hi - lo || 1

  const fmt = (v: number) => `${v < 0 ? "-" : ""}${unit}${nf.format(Math.abs(v))}`
  const mismatched = bars.filter((b) => b.mismatch !== undefined)

  return (
    <div className={`rg-wf ${className}`.trim()} ref={ref} data-shown={shown || undefined}>
      {title ? <p className="rg-wf__title">{title}</p> : null}

      <div className="rg-wf__plot" style={{ height }}>
        {bars.map((b, i) => {
          const top = ((hi - Math.max(b.start, b.end)) / span) * 100
          const h = (Math.abs(b.end - b.start) / span) * 100
          const kind = b.step.total ? "total" : b.step.value < 0 ? "down" : "up"
          return (
            <div className="rg-wf__col" key={b.step.label + i} style={{ ["--rg-wf-i" as string]: i }}>
              <span className="rg-wf__amount" data-kind={kind}>
                {b.step.total ? fmt(b.end) : `${b.step.value < 0 ? "−" : "+"}${unit}${nf.format(Math.abs(b.step.value))}`}
              </span>
              <div className="rg-wf__track">
                <div
                  className="rg-wf__bar"
                  data-kind={kind}
                  style={{ top: `${top}%`, height: `${Math.max(h, 0.6)}%` }}
                  aria-hidden="true"
                />
              </div>
              <span className="rg-wf__label">{b.step.label}</span>
            </div>
          )
        })}
      </div>

      {/* Reconciliation is surfaced, not swallowed. A waterfall whose
          bars do not add up to its total is the one failure mode that
          makes the whole chart worthless, and it is invisible by eye. */}
      {mismatched.length > 0 ? (
        <p className="rg-wf__warn" role="status">
          {mismatched.map((b) => `${b.step.label} is ${fmt(b.mismatch!)} away from the steps before it`).join("; ")}
        </p>
      ) : null}

      <table className="rg-sr">
        <caption>{title ?? "Waterfall data"}</caption>
        <thead>
          <tr>
            <th scope="col">Step</th>
            <th scope="col">Change</th>
            <th scope="col">Running total</th>
          </tr>
        </thead>
        <tbody>
          {bars.map((b, i) => (
            <tr key={b.step.label + i}>
              <th scope="row">{b.step.label}</th>
              <td>{b.step.total ? "Total" : fmt(b.step.value)}</td>
              <td>{fmt(b.end)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
