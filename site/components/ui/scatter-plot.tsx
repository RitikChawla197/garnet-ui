"use client"

import * as React from "react"
import "./scatter-plot.css"

export interface ScatterPoint {
  x: number
  y: number
  label?: string
}

export interface ScatterSeries {
  name: string
  points: ScatterPoint[]
}

export interface ScatterPlotProps {
  series?: ScatterSeries[]
  title?: string
  xLabel?: string
  yLabel?: string
  /** Start both axes at zero. Default false - see the note in the docs. */
  zeroBased?: boolean
  height?: number
  locale?: string
  className?: string
}

const SAMPLE: ScatterSeries[] = [
  {
    name: "Self-serve",
    points: [
      { x: 2, y: 14 }, { x: 4, y: 21 }, { x: 5, y: 19 }, { x: 7, y: 28 },
      { x: 8, y: 25 }, { x: 10, y: 34 }, { x: 11, y: 31 }, { x: 13, y: 40 },
      { x: 14, y: 37 }, { x: 16, y: 46 }, { x: 18, y: 44 }, { x: 19, y: 52 },
    ],
  },
  {
    name: "Sales-led",
    points: [
      { x: 3, y: 38 }, { x: 6, y: 42 }, { x: 9, y: 40 }, { x: 12, y: 49 },
      { x: 15, y: 46 }, { x: 17, y: 55 }, { x: 20, y: 51 },
    ],
  },
]

/** Steps a person would choose: 1, 2, 2.5 or 5 times a power of ten. */
function niceStep(range: number, ticks: number) {
  const raw = range / Math.max(1, ticks)
  const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)))
  const n = raw / mag
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return step * mag
}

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

const PAD = { top: 12, right: 14, bottom: 34, left: 44 }

export function ScatterPlot({
  series = SAMPLE,
  title,
  xLabel = "Weeks since signup",
  yLabel = "Seats",
  zeroBased = false,
  height = 260,
  locale,
  className = "",
}: ScatterPlotProps) {
  const [ref, shown] = useInView<HTMLDivElement>()
  const svgRef = React.useRef<SVGSVGElement>(null)
  const [near, setNear] = React.useState<{ s: number; p: number } | null>(null)
  const nf = React.useMemo(() => new Intl.NumberFormat(locale), [locale])

  const all = series.flatMap((s) => s.points)
  const xs = all.map((p) => p.x)
  const ys = all.map((p) => p.y)
  const xMin = zeroBased ? 0 : Math.min(...xs)
  const xMax = Math.max(...xs)
  const yMin = zeroBased ? 0 : Math.min(...ys)
  const yMax = Math.max(...ys)

  const xStep = niceStep(xMax - xMin || 1, 5)
  const yStep = niceStep(yMax - yMin || 1, 4)
  const x0 = Math.floor(xMin / xStep) * xStep
  const x1 = Math.ceil(xMax / xStep) * xStep
  const y0 = Math.floor(yMin / yStep) * yStep
  const y1 = Math.ceil(yMax / yStep) * yStep

  const W = 520
  const H = height
  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const sx = (v: number) => PAD.left + ((v - x0) / (x1 - x0 || 1)) * plotW
  const sy = (v: number) => PAD.top + plotH - ((v - y0) / (y1 - y0 || 1)) * plotH

  const xTicks: number[] = []
  for (let v = x0; v <= x1 + 1e-9; v += xStep) xTicks.push(+v.toFixed(6))
  const yTicks: number[] = []
  for (let v = y0; v <= y1 + 1e-9; v += yStep) yTicks.push(+v.toFixed(6))

  /* Nearest point in SCREEN space, not data space: the two axes have
     different units and different scales, so "closest" has to be measured
     where the reader is actually pointing. */
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    /* Through the same rect for offset and scale, so the hit test stays
       correct under page zoom and any CSS sizing of the svg. */
    const px = ((e.clientX - r.left) / r.width) * W
    const py = ((e.clientY - r.top) / r.height) * H
    let best: { s: number; p: number } | null = null
    let bestD = 26 * 26 // squared radius: a 3px dot is not a tap target
    series.forEach((s, si) =>
      s.points.forEach((pt, pi) => {
        const dx = sx(pt.x) - px
        const dy = sy(pt.y) - py
        const d = dx * dx + dy * dy
        if (d < bestD) {
          bestD = d
          best = { s: si, p: pi }
        }
      }),
    )
    setNear(best)
  }

  const active = near ? series[near.s]?.points[near.p] : null

  return (
    <div className={`rg-scp ${className}`.trim()} ref={ref} data-shown={shown || undefined}>
      <div className="rg-scp__top">
        {title ? <p className="rg-scp__title">{title}</p> : null}
        <div className="rg-scp__legend">
          {series.map((s, i) => (
            <span className="rg-scp__key" key={s.name} data-i={i}>
              <span className="rg-scp__dot" aria-hidden="true" />
              {s.name}
            </span>
          ))}
        </div>
      </div>

      <svg
        ref={svgRef}
        className="rg-scp__svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${title ?? "Scatter plot"}. ${all.length} points. ${xLabel} from ${nf.format(xMin)} to ${nf.format(xMax)}, ${yLabel} from ${nf.format(yMin)} to ${nf.format(yMax)}. The figures follow in a table.`}
        onPointerMove={onMove}
        onPointerLeave={() => setNear(null)}
      >
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line className="rg-scp__grid" x1={PAD.left} x2={W - PAD.right} y1={sy(t)} y2={sy(t)} />
            <text className="rg-scp__tick rg-scp__tick--y" x={PAD.left - 7} y={sy(t)}>
              {nf.format(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={`x${t}`} className="rg-scp__tick" x={sx(t)} y={H - PAD.bottom + 16}>
            {nf.format(t)}
          </text>
        ))}

        <text className="rg-scp__axis" x={PAD.left + plotW / 2} y={H - 4}>
          {xLabel}
        </text>
        <text
          className="rg-scp__axis"
          transform={`translate(11 ${PAD.top + plotH / 2}) rotate(-90)`}
        >
          {yLabel}
        </text>

        {series.map((s, si) =>
          s.points.map((pt, pi) => (
            <circle
              key={`${si}-${pi}`}
              className="rg-scp__pt"
              data-i={si}
              data-on={near && near.s === si && near.p === pi ? "" : undefined}
              cx={sx(pt.x)}
              cy={sy(pt.y)}
              r={5}
              style={{ ["--rg-scp-d" as string]: `${(si * 7 + pi) * 18}ms` }}
            />
          )),
        )}

        {active ? (
          <g className="rg-scp__readout" aria-hidden="true">
            <line
              className="rg-scp__crosshair"
              x1={sx(active.x)}
              x2={sx(active.x)}
              y1={PAD.top}
              y2={PAD.top + plotH}
            />
          </g>
        ) : null}
      </svg>

      {/* Not a live region: it changes on every pixel of pointer movement
          and announcing that would be unusable. The table below is how
          this chart is read without sight. */}
      <p className="rg-scp__value" aria-hidden="true">
        {active
          ? `${series[near!.s].name} — ${xLabel} ${nf.format(active.x)}, ${yLabel} ${nf.format(active.y)}`
          : `${all.length} points across ${series.length} series`}
      </p>

      <table className="rg-sr">
        <caption>{title ?? "Scatter plot data"}</caption>
        <thead>
          <tr>
            <th scope="col">Series</th>
            <th scope="col">{xLabel}</th>
            <th scope="col">{yLabel}</th>
          </tr>
        </thead>
        <tbody>
          {series.map((s) =>
            s.points.map((p, i) => (
              <tr key={`${s.name}-${i}`}>
                <th scope="row">{s.name}</th>
                <td>{nf.format(p.x)}</td>
                <td>{nf.format(p.y)}</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  )
}
