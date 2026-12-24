"use client"

import * as React from "react"
import "./donut-chart.css"

export interface Slice {
  name: string
  value: number
}

export interface DonutChartProps {
  title?: string
  slices: Slice[]
  /** Shown in the middle. Defaults to the total. */
  centerLabel?: string
  centerSub?: string
  size?: number
  format?: (n: number) => string
  className?: string
}

const R = 70
const STROKE = 26
const C = 2 * Math.PI * R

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

export function DonutChart({
  title,
  slices,
  centerLabel,
  centerSub,
  size = 200,
  format = (n) => String(Math.round(n * 100) / 100),
  className,
}: DonutChartProps) {
  const [figRef, inView] = useInView<HTMLElement>()
  const [hover, setHover] = React.useState<number | null>(null)
  const total = slices.reduce((a, s) => a + s.value, 0)

  /**
   * Offsets accumulate from the running total rather than being computed
   * per slice from a percentage. Rounding each slice independently is how
   * donuts end up with a hairline gap, or a last slice that overshoots.
   */
  let acc = 0
  const arcs = slices.map((s) => {
    const frac = total > 0 ? s.value / total : 0
    const arc = { len: frac * C, offset: acc * C, frac }
    acc += frac
    return arc
  })

  const shown = hover === null ? null : slices[hover]

  return (
    <figure ref={figRef} data-shown={inView || undefined} className={["rg-dc", className].filter(Boolean).join(" ")}>
      {title ? <figcaption className="rg-dc__title">{title}</figcaption> : null}

      <div className="rg-dc__row">
        <div className="rg-dc__ring" style={{ width: size, height: size }}>
          <svg
            viewBox="0 0 200 200"
            role="img"
            aria-label={`${title ?? "Donut chart"}. ${slices.map((s) => `${s.name}, ${Math.round((s.value / (total || 1)) * 100)} percent`).join(". ")}. The full figures follow in a table.`}
          >
            {/* Rotated so the first slice starts at twelve o'clock, which is
                where every reader expects a donut to begin. */}
            <g transform="rotate(-90 100 100)">
              <circle className="rg-dc__track" cx="100" cy="100" r={R} strokeWidth={STROKE} />
              {/* A plain group to animate. The parent carries a transform
                  ATTRIBUTE, and a CSS transform on the same element would
                  replace it rather than compose with it - taking the
                  twelve-o'clock start with it. */}
              <g className="rg-dc__spin">
              {arcs.map((a, i) => (
                <circle
                  key={slices[i].name}
                  className="rg-dc__arc"
                  data-s={i % 4}
                  data-dim={hover !== null && hover !== i || undefined}
                  cx="100"
                  cy="100"
                  r={R}
                  strokeWidth={STROKE}
                  strokeDasharray={`${a.len} ${C - a.len}`}
                  strokeDashoffset={-a.offset}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                />
              ))}
              </g>
            </g>
          </svg>
          <div className="rg-dc__center" aria-hidden="true">
            <p className="rg-dc__big">
              {shown ? `${Math.round(shown.value / (total || 1) * 100)}%` : centerLabel ?? format(total)}
            </p>
            <p className="rg-dc__sub">{shown ? shown.name : centerSub ?? "total"}</p>
          </div>
        </div>

        <ul className="rg-dc__legend">
          {slices.map((s, i) => (
            <li
              key={s.name}
              data-dim={hover !== null && hover !== i || undefined}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            >
              <span className="rg-dc__dot" data-s={i % 4} />
              <span className="rg-dc__name">{s.name}</span>
              <b>{format(s.value)}</b>
            </li>
          ))}
        </ul>
      </div>

      <table className="rg-sr">
        <caption>{title ?? "Chart data"}</caption>
        <thead>
          <tr><th scope="col">Slice</th><th scope="col">Value</th><th scope="col">Share</th></tr>
        </thead>
        <tbody>
          {slices.map((s) => (
            <tr key={s.name}>
              <th scope="row">{s.name}</th>
              <td>{format(s.value)}</td>
              <td>{Math.round((s.value / (total || 1)) * 100)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export default DonutChart
