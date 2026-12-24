"use client"

import * as React from "react"
import "./bar-chart.css"

export interface BarSeries {
  name: string
  values: number[]
}

export interface BarChartProps {
  title?: string
  labels: string[]
  series: BarSeries[]
  height?: number
  format?: (n: number) => string
  /** Stack series instead of grouping them side by side. */
  stacked?: boolean
  className?: string
}

const W = 640
const PAD = { t: 18, r: 18, b: 32, l: 46 }

function niceStep(range: number, ticks: number) {
  const raw = range / Math.max(1, ticks)
  const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)))
  const n = raw / mag
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return step * mag
}

/* Entrance animation gate. Inlined rather than imported so the chart stays
   a single file with no dependency, which is the whole point of these.
   Falls open: if IntersectionObserver is missing the chart simply shows. */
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

export function BarChart({
  title,
  labels,
  series,
  height = 280,
  format = (n) => String(Math.round(n * 100) / 100),
  stacked = false,
  className,
}: BarChartProps) {
  const [figRef, inView] = useInView<HTMLElement>()
  const [hover, setHover] = React.useState<number | null>(null)
  const H = height

  const totals = labels.map((_, i) =>
    stacked ? series.reduce((a, s) => a + (s.values[i] ?? 0), 0) : Math.max(...series.map((s) => s.values[i] ?? 0)),
  )
  const step = niceStep(Math.max(...totals, 1), 4)
  const max = Math.ceil(Math.max(...totals, 1) / step) * step
  const ticks: number[] = []
  for (let v = 0; v <= max + 1e-9; v += step) ticks.push(+v.toFixed(6))

  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b
  const slot = plotW / labels.length
  /* A fixed fraction of the slot, so adding a label narrows the bars rather
     than letting them overflow into each other. */
  const groupW = slot * 0.62
  const barW = stacked ? groupW : groupW / series.length
  const yOf = (v: number) => PAD.t + plotH - (v / max) * plotH

  return (
    <figure ref={figRef} data-shown={inView || undefined} className={["rg-bc", className].filter(Boolean).join(" ")}>
      {title ? <figcaption className="rg-bc__title">{title}</figcaption> : null}

      <div className="rg-bc__wrap">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="rg-bc__svg"
          role="img"
          aria-label={`${title ?? "Bar chart"}. ${labels.length} groups. The full figures follow in a table.`}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className="rg-bc__grid" x1={PAD.l} x2={W - PAD.r} y1={yOf(t)} y2={yOf(t)} />
              <text className="rg-bc__tick" x={PAD.l - 9} y={yOf(t)} dominantBaseline="middle" textAnchor="end">
                {format(t)}
              </text>
            </g>
          ))}

          {labels.map((l, i) => {
            const cx = PAD.l + slot * i + slot / 2
            let stackTop = 0
            return (
              <g
                key={l}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                data-on={hover === i || undefined}
                className="rg-bc__group"
              >
                {/* A full-height target per group, so the hover does not
                    depend on landing on a one-pixel bar. */}
                <rect className="rg-bc__hit" x={PAD.l + slot * i} y={PAD.t} width={slot} height={plotH} />
                {series.map((s, si) => {
                  const v = s.values[i] ?? 0
                  const h = (v / max) * plotH
                  const x = stacked ? cx - groupW / 2 : cx - groupW / 2 + si * barW
                  const y = stacked ? PAD.t + plotH - stackTop - h : PAD.t + plotH - h
                  if (stacked) stackTop += h
                  return (
                    <rect
                      key={s.name}
                      className="rg-bc__bar"
                      data-s={si}
                      /* Left to right by group, then by series within it. */
                      style={{ animationDelay: `${i * 42 + si * 70}ms` }}
                      x={x + (stacked ? 0 : 1)}
                      y={y}
                      width={Math.max(1, barW - (stacked ? 0 : 2))}
                      height={Math.max(0, h)}
                      rx={Math.min(4, barW / 3)}
                    />
                  )
                })}
                <text className="rg-bc__tick" x={cx} y={H - 11} textAnchor="middle">{l}</text>
              </g>
            )
          })}
        </svg>

        {hover !== null ? (
          <div
            className="rg-bc__readout"
            style={{ left: `${((PAD.l + slot * hover + slot / 2) / W) * 100}%` }}
            aria-hidden="true"
          >
            <p className="rg-bc__when">{labels[hover]}</p>
            {series.map((s, si) => (
              <p key={s.name} className="rg-bc__item">
                <span className="rg-bc__dot" data-s={si} />
                {s.name}
                <b>{format(s.values[hover] ?? 0)}</b>
              </p>
            ))}
          </div>
        ) : null}
      </div>

      <table className="rg-sr">
        <caption>{title ?? "Chart data"}</caption>
        <thead>
          <tr>
            <th scope="col">Group</th>
            {series.map((s) => <th key={s.name} scope="col">{s.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={l}>
              <th scope="row">{l}</th>
              {series.map((s) => <td key={s.name}>{format(s.values[i] ?? 0)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export default BarChart
