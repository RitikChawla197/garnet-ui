"use client"

import * as React from "react"
import "./timezone-meeting-planner.css"
import { motion, useReducedMotion } from "motion/react"

export interface PlannerCity {
  id: string
  name: string
  /** Hours from UTC. Half-hour zones are fine: 5.5 for IST. */
  offset: number
  abbr?: string
}

export type HourBand = "work" | "fringe" | "night"

export function bandFor(localHour: number, workStart: number, workEnd: number): HourBand {
  if (localHour >= workStart && localHour < workEnd) return "work"
  if (localHour >= workStart - 2 && localHour < workStart) return "fringe"
  if (localHour >= workEnd && localHour < workEnd + 2) return "fringe"
  return "night"
}

function localHourAt(utcHour: number, offset: number) {
  return ((Math.floor(utcHour + offset) % 24) + 24) % 24
}

function clockLabel(utcHour: number, offset: number) {
  const total = ((utcHour + offset) % 24 + 24) % 24
  const h = Math.floor(total)
  const m = Math.round((total - h) * 60)
  const suffix = h < 12 ? "am" : "pm"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m ? `${h12}:${String(m).padStart(2, "0")}${suffix}` : `${h12}${suffix}`
}

export interface CityRowProps {
  city: PlannerCity
  selected: number
  workStart: number
  workEnd: number
  onPick?: (utcHour: number) => void
  className?: string
}

export function CityRow({ city, selected, workStart, workEnd, onPick, className = "" }: CityRowProps) {
  const band = bandFor(localHourAt(selected, city.offset), workStart, workEnd)
  return (
    <div className={`rg-tzp__row ${className}`.trim()}>
      <div className="rg-tzp__city">
        <span className="rg-tzp__city-name">{city.name}</span>
        <span className="rg-tzp__city-time" data-band={band}>
          {clockLabel(selected, city.offset)}
        </span>
      </div>
      <div className="rg-tzp__cells">
        {Array.from({ length: 24 }, (_, h) => {
          const b = bandFor(localHourAt(h, city.offset), workStart, workEnd)
          return (
            <span
              key={h}
              className="rg-tzp__cell"
              data-band={b}
              data-on={h === selected ? "true" : "false"}
              onClick={onPick ? () => onPick(h) : undefined}
            />
          )
        })}
      </div>
    </div>
  )
}

export interface TimezonePlannerProps {
  cities: PlannerCity[]
  /** The UTC hour under the scrubber, 0 to 23. Omit onChange to keep it inside. */
  value?: number
  onChange?: (utcHour: number) => void
  workStart?: number
  workEnd?: number
  className?: string
}

export function TimezonePlanner({
  cities,
  value,
  onChange,
  workStart = 9,
  workEnd = 17,
  className = "",
}: TimezonePlannerProps) {
  const reduce = Boolean(useReducedMotion())
  const [inner, setInner] = React.useState(value ?? 14)
  const selected = onChange ? (value ?? 14) : inner
  const setSelected = (h: number) => {
    const clamped = Math.max(0, Math.min(23, h))
    if (onChange) onChange(clamped)
    else setInner(clamped)
  }

  const gridRef = React.useRef<HTMLDivElement | null>(null)
  const [dragging, setDragging] = React.useState(false)

  /** Measures the cell strip itself, not the row, so the label column is excluded. */
  const hourFromX = (clientX: number) => {
    const el = gridRef.current?.querySelector(".rg-tzp__cells")
    if (!el) return selected
    const r = el.getBoundingClientRect()
    if (r.width <= 0) return selected
    return Math.max(0, Math.min(23, Math.floor(((clientX - r.left) / r.width) * 24)))
  }

  const overlap = React.useMemo(
    () =>
      Array.from({ length: 24 }, (_, h) =>
        cities.reduce(
          (n, c) => n + (bandFor(localHourAt(h, c.offset), workStart, workEnd) === "work" ? 1 : 0),
          0,
        ),
      ),
    [cities, workStart, workEnd],
  )

  const best = Math.max(...overlap, 0)
  const here = overlap[selected] ?? 0

  return (
    <div className={`rg-tzp ${className}`.trim()}>
      <div className="rg-tzp__head">
        <span className="rg-tzp__title">Overlap</span>
        <span className="rg-tzp__readout">
          <span className="rg-tzp__readout-n" data-full={here === cities.length ? "true" : "false"}>
            {here}/{cities.length}
          </span>
          <span className="rg-tzp__readout-k">in working hours at {clockLabel(selected, 0)} UTC</span>
        </span>
      </div>

      <div className="rg-tzp__body">
        <div
          className="rg-tzp__grid"
          ref={gridRef}
          role="slider"
          tabIndex={0}
          aria-label="Meeting hour, UTC"
          aria-valuemin={0}
          aria-valuemax={23}
          aria-valuenow={selected}
          aria-valuetext={`${clockLabel(selected, 0)} UTC, ${here} of ${cities.length} in working hours`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            setDragging(true)
            setSelected(hourFromX(e.clientX))
          }}
          onPointerMove={(e) => {
            if (dragging) setSelected(hourFromX(e.clientX))
          }}
          onPointerUp={(e) => {
            e.currentTarget.releasePointerCapture(e.pointerId)
            setDragging(false)
          }}
          onPointerCancel={() => setDragging(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") {
              e.preventDefault()
              setSelected(selected + 1)
            } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
              e.preventDefault()
              setSelected(selected - 1)
            } else if (e.key === "Home") {
              e.preventDefault()
              setSelected(0)
            } else if (e.key === "End") {
              e.preventDefault()
              setSelected(23)
            }
          }}
          data-dragging={dragging ? "true" : "false"}
        >
          <div className="rg-tzp__overlap">
            <span className="rg-tzp__spacer" aria-hidden />
            <span className="rg-tzp__ov-strip">
              {overlap.map((n, h) => (
                <span
                  key={h}
                  className="rg-tzp__ov"
                  data-best={n === best && best > 0 ? "true" : "false"}
                  style={{ "--ov": cities.length ? n / cities.length : 0 } as React.CSSProperties}
                />
              ))}
            </span>
          </div>

          <div className="rg-tzp__rows">
            {cities.map((c) => (
              <CityRow
                key={c.id}
                city={c}
                selected={selected}
                workStart={workStart}
                workEnd={workEnd}
              />
            ))}
          </div>

          <div className="rg-tzp__ruler" aria-hidden>
            <span className="rg-tzp__spacer" />
            <span className="rg-tzp__ruler-strip">
              {[0, 6, 12, 18].map((h) => (
                <span key={h} className="rg-tzp__tick" style={{ left: `${(h / 24) * 100}%` }}>
                  {h.toString().padStart(2, "0")}
                </span>
              ))}
            </span>
          </div>

          <div className="rg-tzp__scrub-track" aria-hidden>
            <motion.div
              className="rg-tzp__scrub"
              animate={{ left: `${((selected + 0.5) / 24) * 100}%` }}
              transition={
                reduce || dragging
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 520, damping: 36, mass: 0.6 }
              }
            >
              <span className="rg-tzp__scrub-cap">{clockLabel(selected, 0)}</span>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="rg-tzp__legend">
        <span className="rg-tzp__key"><i className="rg-tzp__swatch" data-band="work" />working</span>
        <span className="rg-tzp__key"><i className="rg-tzp__swatch" data-band="fringe" />fringe</span>
        <span className="rg-tzp__key"><i className="rg-tzp__swatch" data-band="night" />night</span>
        <span className="rg-tzp__hint">drag, or use arrow keys</span>
      </div>
    </div>
  )
}

export default TimezonePlanner
