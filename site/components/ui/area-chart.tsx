"use client"

import * as React from "react"
import "./area-chart.css"

export interface AreaSeries {
  name: string
  values: number[]
}

export interface AreaChartProps {
  title?: string
  labels: string[]
  series: AreaSeries[]
  height?: number
  format?: (n: number) => string
  /** Bands sit on top of each other and sum to a total. Default true. */
  stacked?: boolean
  className?: string
}

const W = 640
const PAD = { t: 18, r: 18, b: 30, l: 46 }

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


function niceStep(range: number, ticks: number) {
  const raw = range / Math.max(1, ticks)
  const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)))
  const n = raw / mag
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return step * mag
}

export function AreaChart({
  title,
  labels,
  series,
  height = 280,
  format = (n) => String(Math.round(n * 100) / 100),
  stacked = true,
  className,
}: AreaChartProps) {
  const svgRef = React.useRef<SVGSVGElement | null>(null)
  const [figRef, shown] = useInView<HTMLElement>()
  const [hover, setHover] = React.useState<number | null>(null)
  const H = height

  /* React.useId() returns a value with colons in it (":r1:"). Those are
     legal in an id attribute but break a url(#...) reference, so every
     gradient id here is sanitised. Two of these charts on one page
     otherwise share a gradient and the second silently takes the first's
     colours - the single most common bug in hand-rolled SVG charts. */
  const rawId = React.useId()
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "")
  const gradId = (i: number) => `rg-ac-${uid}-${i}`

  /* Stacked baselines accumulate from a running total rather than each
     band computing its own offset, so the bands always close exactly on
     the total instead of drifting apart by a rounding error per point. */
  const tops: number[][] = []
  const bases: number[][] = []
  const running = new Array(labels.length).fill(0)
  for (const s of series) {
    const base = stacked ? [...running] : new Array(labels.length).fill(0)
    const top = labels.map((_, i) => base[i] + (s.values[i] ?? 0))
    bases.push(base)
    tops.push(top)
    if (stacked) for (let i = 0; i < running.length; i++) running[i] = top[i]
  }

  const peak = Math.max(...tops.flat(), 0)
  const step = niceStep(peak || 1, 4)
  const max = Math.ceil(peak / step) * step || 1
  const ticks: number[] = []
  for (let v = 0; v <= max + 1e-9; v += step) ticks.push(+v.toFixed(6))

  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b
  const x = (i: number) =>
    PAD.l + (labels.length === 1 ? plotW / 2 : (i / (labels.length - 1)) * plotW)
  const y = (v: number) => PAD.t + plotH - (v / max) * plotH

  const band = (top: number[], base: number[]) => {
    const up = top.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`)
    const down = base
      .map((v, i) => ({ v, i }))
      .reverse()
      .map(({ v, i }) => `L${x(i).toFixed(2)} ${y(v).toFixed(2)}`)
    return `${up.join(" ")} ${down.join(" ")} Z`
  }

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    /* Offset and scale both come from the same rect, so the mapping holds
       under page zoom and inside a scaled container. */
    const px = ((e.clientX - rect.left) / rect.width) * W
    const t = (px - PAD.l) / (plotW || 1)
    const i = Math.round(t * (labels.length - 1))
    setHover(Math.min(labels.length - 1, Math.max(0, i)))
  }

  return (
    <figure ref={figRef} data-shown={shown || undefined} className={["rg-ac", className].filter(Boolean).join(" ")}>
      {title ? <figcaption className="rg-ac__title">{title}</figcaption> : null}

      <div className="rg-ac__wrap">
        <svg
          ref={svgRef}
          className="rg-ac__svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={title ? `${title}. Data follows in a table.` : "Area chart. Data follows in a table."}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <clipPath id={`rg-ac-wipe-${uid}`}>
              <rect className="rg-ac__wipe" x="0" y="0" width={W} height={H} />
            </clipPath>
            {series.map((_, si) => (
              <linearGradient key={si} id={gradId(si)} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" className="rg-ac__stop0" data-s={si % 3} />
                <stop offset="100%" className="rg-ac__stop1" data-s={si % 3} />
              </linearGradient>
            ))}
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              <line className="rg-ac__grid" x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} />
              <text className="rg-ac__tick" x={PAD.l - 8} y={y(t) + 3.5} textAnchor="end">
                {format(t)}
              </text>
            </g>
          ))}

          {/* Painted back to front so the fills never overlap. Translucent
              bands stacked on each other read as a colour that is in no
              legend, which is why these are opaque and ordered. */}
          <g clipPath={`url(#rg-ac-wipe-${uid})`}>
            {[...series].map((s, si) => si).reverse().map((si) => (
              <path key={si} className="rg-ac__band" d={band(tops[si], bases[si])} fill={`url(#${gradId(si)})`} />
            ))}
          </g>
          {[...series].map((s, si) => si).reverse().map((si) => (
            <path
              key={`l${si}`}
              className="rg-ac__edge"
              data-s={si % 3}
              /* pathLength normalises every path to 1, so one dash rule
                 draws any of them without measuring geometry. */
              pathLength={1}
              style={{ animationDelay: `${si * 90}ms` }}
              d={tops[si].map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join(" ")}
            />
          ))}

          {hover !== null ? (
            <g className="rg-ac__cursor">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + plotH} />
              {series.map((s, si) => (
                <circle key={si} data-s={si % 3} cx={x(hover)} cy={y(tops[si][hover])} r={4} />
              ))}
            </g>
          ) : null}

          {labels.map((l, i) =>
            labels.length > 6 && i % 2 === 1 ? null : (
              <text key={l + i} className="rg-ac__xtick" x={x(i)} y={H - 10} textAnchor="middle">
                {l}
              </text>
            ),
          )}
        </svg>

        {hover !== null ? (
          <div
            className="rg-ac__readout"
            style={{ left: `${(x(hover) / W) * 100}%` }}
            aria-hidden="true"
          >
            <b>{labels[hover]}</b>
            {series.map((s, si) => (
              <span key={s.name}>
                <i data-s={si % 3} />
                {s.name}
                <em>{format(s.values[hover] ?? 0)}</em>
              </span>
            ))}
            {stacked && series.length > 1 ? (
              <span className="rg-ac__total">
                Total<em>{format(series.reduce((a, s) => a + (s.values[hover] ?? 0), 0))}</em>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* The readout is deliberately not a live region: it changes on every
          pixel of pointer movement. The table is how this is read aloud. */}
      <table className="rg-sr">
        <caption>{title ?? "Area chart data"}</caption>
        <thead>
          <tr>
            <th scope="col">Point</th>
            {series.map((s) => (
              <th key={s.name} scope="col">{s.name}</th>
            ))}
            {stacked && series.length > 1 ? <th scope="col">Total</th> : null}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={l + i}>
              <th scope="row">{l}</th>
              {series.map((s) => (
                <td key={s.name}>{format(s.values[i] ?? 0)}</td>
              ))}
              {stacked && series.length > 1 ? (
                <td>{format(series.reduce((a, s) => a + (s.values[i] ?? 0), 0))}</td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>

      {series.length > 1 ? (
        <ul className="rg-ac__legend">
          {series.map((s, si) => (
            <li key={s.name}>
              <i data-s={si % 3} />
              {s.name}
            </li>
          ))}
        </ul>
      ) : null}
    </figure>
  )
}
