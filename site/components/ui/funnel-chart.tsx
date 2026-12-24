"use client"

import * as React from "react"
import "./funnel-chart.css"

export interface FunnelStage {
  label: string
  value: number
  /** Optional note shown under the stage, e.g. "paid traffic only". */
  note?: string
}

export interface FunnelChartProps {
  stages?: FunnelStage[]
  title?: string
  /** Locale for the figures. Defaults to the reader's. */
  locale?: string
  /** Show the drop between each pair of stages. Default true. */
  showDropOff?: boolean
  className?: string
}

const STAGES: FunnelStage[] = [
  { label: "Visited pricing", value: 48210 },
  { label: "Started trial", value: 12408 },
  { label: "Activated", value: 7960 },
  { label: "Invited a teammate", value: 3115 },
  { label: "Converted to paid", value: 1842 },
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
      (entries) => {
        if (entries[0]?.isIntersecting) {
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

/** One decimal, but only when it earns it: 25% not 25.0%, 2.4% not 2%. */
function pct(part: number, whole: number): string {
  if (!whole) return "—"
  const v = (part / whole) * 100
  const rounded = v >= 10 ? Math.round(v) : Math.round(v * 10) / 10
  return `${rounded}%`
}

export function FunnelChart({
  stages = STAGES,
  title,
  locale,
  showDropOff = true,
  className = "",
}: FunnelChartProps) {
  const [ref, shown] = useInView<HTMLDivElement>()
  const nf = React.useMemo(() => new Intl.NumberFormat(locale), [locale])

  const top = stages[0]?.value ?? 0

  return (
    <div className={`rg-fn ${className}`.trim()} ref={ref} data-shown={shown || undefined}>
      {title ? <p className="rg-fn__title">{title}</p> : null}

      <ol className="rg-fn__list">
        {stages.map((stage, i) => {
          const prev = i === 0 ? null : stages[i - 1]
          /* Width is proportional to the value, and the bar is a
             rectangle. A tapering trapezoid encodes the drop in an area,
             and the eye reads area, so a stage that halves looks like it
             fell much further than half. */
          const width = top ? Math.max((stage.value / top) * 100, 1.5) : 0
          const dropped = prev ? prev.value - stage.value : 0

          return (
            <li className="rg-fn__stage" key={stage.label + i} style={{ ["--rg-fn-i" as string]: i }}>
              <div className="rg-fn__head">
                <span className="rg-fn__label">{stage.label}</span>
                <span className="rg-fn__value">{nf.format(stage.value)}</span>
              </div>

              <div className="rg-fn__track">
                <div
                  className="rg-fn__bar"
                  style={{ ["--rg-fn-w" as string]: `${width}%` }}
                  aria-hidden="true"
                />
              </div>

              <div className="rg-fn__meta">
                {/* Both rates, each named. A funnel that prints one bare
                    percentage per stage is ambiguous: "32%" is a very
                    different claim depending on what it divides by. */}
                {prev ? (
                  <span className="rg-fn__rate">
                    <span className="rg-fn__rateNum">{pct(stage.value, prev.value)}</span>
                    <span className="rg-fn__rateWhat"> of previous</span>
                  </span>
                ) : (
                  <span className="rg-fn__rate rg-fn__rate--top">Entry stage</span>
                )}
                {i > 0 ? (
                  <span className="rg-fn__rate">
                    <span className="rg-fn__rateNum">{pct(stage.value, top)}</span>
                    <span className="rg-fn__rateWhat"> of entry</span>
                  </span>
                ) : null}
                {stage.note ? <span className="rg-fn__note">{stage.note}</span> : null}
              </div>

              {showDropOff && prev && dropped > 0 ? (
                <p className="rg-fn__drop">
                  <span className="rg-fn__dropIcon" aria-hidden="true" />
                  {nf.format(dropped)} lost here
                </p>
              ) : null}
            </li>
          )
        })}
      </ol>

      {/* The chart is a set of divs; this is the only part a screen reader
          can actually read. Both rates are spelled out as columns rather
          than left for the reader to divide. */}
      <table className="rg-sr">
        <caption>{title ?? "Funnel data"}</caption>
        <thead>
          <tr>
            <th scope="col">Stage</th>
            <th scope="col">Count</th>
            <th scope="col">Share of previous stage</th>
            <th scope="col">Share of entry stage</th>
          </tr>
        </thead>
        <tbody>
          {stages.map((stage, i) => (
            <tr key={stage.label + i}>
              <th scope="row">{stage.label}</th>
              <td>{nf.format(stage.value)}</td>
              <td>{i === 0 ? "—" : pct(stage.value, stages[i - 1].value)}</td>
              <td>{i === 0 ? "100%" : pct(stage.value, top)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
