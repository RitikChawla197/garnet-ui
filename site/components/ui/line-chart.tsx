"use client"

import * as React from "react"
import "./line-chart.css"

export interface Series {
  name: string
  values: number[]
}

export interface LineChartProps {
  title?: string
  labels: string[]
  series: Series[]
  height?: number
  /** Formats every value: axis, readout and the data table alike. */
  format?: (n: number) => string
  /** Fill under the first series. */
  area?: boolean
  className?: string
}

const W = 640
const PAD = { t: 18, r: 18, b: 30, l: 46 }

/**
 * Rounds an axis to steps a person would choose: 1, 2, 2.5 or 5 times a
 * power of ten. Dividing a raw range by the tick count instead is how
 * charts end up labelled 0, 237, 474.
 */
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

export function LineChart({
  title,
  labels,
  series,
  height = 280,
  format = (n) => String(Math.round(n * 100) / 100),
  area = false,
  className,
}: LineChartProps) {
  const svgRef = React.useRef<SVGSVGElement | null>(null)
  const [figRef, shown] = useInView<HTMLElement>()
  const [hover, setHover] = React.useState<number | null>(null)
  const H = height

  const all = series.flatMap((s) => s.values)
  const rawMax = Math.max(...all, 0)
  const rawMin = Math.min(...all, 0)
  const step = niceStep(rawMax - rawMin || 1, 4)
  const max = Math.ceil(rawMax / step) * step
  const min = Math.floor(rawMin / step) * step
  const ticks: number[] = []
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(+v.toFixed(6))

  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b
  const x = (i: number) =>
    PAD.l + (labels.length === 1 ? plotW / 2 : (i / (labels.length - 1)) * plotW)
  const y = (v: number) => PAD.t + plotH - ((v - min) / (max - min || 1)) * plotH

  const path = (vals: number[]) =>
    vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join(" ")

  /* Offset and scale both come from the same rect, so the mapping survives
     any zoom the page applies. */
  const track = (e: React.PointerEvent) => {
    const r = svgRef.current?.getBoundingClientRect()
    if (!r || r.width < 1) return
    const px = ((e.clientX - r.left) / r.width) * W
    const i = Math.round(((px - PAD.l) / plotW) * (labels.length - 1))
    setHover(Math.max(0, Math.min(labels.length - 1, i)))
  }

  return (
    <figure ref={figRef} data-shown={shown || undefined} className={["rg-lc", className].filter(Boolean).join(" ")}>
      {title ? <figcaption className="rg-lc__title">{title}</figcaption> : null}

      <div className="rg-lc__wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="rg-lc__svg"
          role="img"
          aria-label={`${title ?? "Line chart"}. ${series.map((s) => `${s.name}, ${format(s.values[s.values.length - 1])} at ${labels[labels.length - 1]}`).join(". ")}. The full figures follow in a table.`}
          onPointerMove={track}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className="rg-lc__grid" x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} />
              <text className="rg-lc__tick" x={PAD.l - 9} y={y(t)} dominantBaseline="middle" textAnchor="end">
                {format(t)}
              </text>
            </g>
          ))}

          {labels.map((l, i) =>
            /* Every other label below six points, so they never collide. */
            labels.length > 6 && i % 2 ? null : (
              <text key={l} className="rg-lc__tick" x={x(i)} y={H - 10} textAnchor="middle">
                {l}
              </text>
            ),
          )}

          {area && series[0] ? (
            <path
              className="rg-lc__area"
              d={`${path(series[0].values)} L${x(labels.length - 1)} ${y(min)} L${x(0)} ${y(min)} Z`}
            />
          ) : null}

          {series.map((s, si) => (
            <path
              key={s.name}
              className="rg-lc__line"
              data-s={si}
              d={path(s.values)}
              pathLength={1}
              style={{ animationDelay: `${si * 110}ms` }}
            />
          ))}

          {hover !== null ? (
            <g className="rg-lc__cursor">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + plotH} />
              {series.map((s, si) => (
                <circle key={s.name} data-s={si} cx={x(hover)} cy={y(s.values[hover])} r="4.5" />
              ))}
            </g>
          ) : null}
        </svg>

        {hover !== null ? (
          <div
            className="rg-lc__readout"
            style={{ left: `${(x(hover) / W) * 100}%` }}
            /* Not a live region: it changes on every pixel of pointer
               movement, and announcing that would be unusable. The table
               below is how this data is read non-visually. */
            aria-hidden="true"
          >
            <p className="rg-lc__when">{labels[hover]}</p>
            {series.map((s, si) => (
              <p key={s.name} className="rg-lc__item">
                <span className="rg-lc__dot" data-s={si} />
                {s.name}
                <b>{format(s.values[hover])}</b>
              </p>
            ))}
          </div>
        ) : null}
      </div>

      {/**
       * The chart as a table, for anyone who cannot see it. A chart without
       * this is simply unreadable to a screen reader, and an aria-label
       * summarising the trend is not the same as the figures.
       */}
      <table className="rg-sr">
        <caption>{title ?? "Chart data"}</caption>
        <thead>
          <tr>
            <th scope="col">Point</th>
            {series.map((s) => (
              <th key={s.name} scope="col">{s.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={l}>
              <th scope="row">{l}</th>
              {series.map((s) => (
                <td key={s.name}>{format(s.values[i])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export default LineChart
