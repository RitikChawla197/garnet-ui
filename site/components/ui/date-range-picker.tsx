"use client"

import * as React from "react"
import "./date-range-picker.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface DateRangeValue {
  start: string
  end: string
}

export interface DateRangePreset {
  id: string
  label: string
  days: number
}

export type DatePickerVariant = "single" | "dual"
export type DatePickerSelection = "single" | "range"

export interface DateRangePickerProps {
  /** Layout preset: compact 1-month date picker or 2-month range picker. Defaults to "dual". */
  variant?: DatePickerVariant
  /** Controlled selection behavior: locks to "single" date or "range". When omitted on variant="single", users can switch live. */
  selection?: DatePickerSelection
  /** Initial selection mode when uncontrolled on variant="single". Defaults to "single". */
  defaultSelection?: DatePickerSelection
  onSelectionChange?: (selection: DatePickerSelection) => void
  /** Controlled single date in YYYY-MM-DD format (when selection="single"). */
  date?: string
  defaultDate?: string
  onDateChange?: (iso: string) => void
  /** Controlled range in YYYY-MM-DD format (when selection="range"). */
  value?: DateRangeValue
  defaultValue?: DateRangeValue
  onChange?: (range: DateRangeValue) => void
  /** Render the calendar panel inline or inside a dropdown trigger. Defaults to "inline". */
  mode?: "inline" | "popover"
  /** Toggle showing previous-period comparison range (dual range mode). */
  compare?: boolean
  onCompareChange?: (enabled: boolean) => void
  presets?: DateRangePreset[]
  className?: string
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const DEFAULT_PRESETS: DateRangePreset[] = [
  { id: "7d", label: "Last 7d", days: 7 },
  { id: "14d", label: "Last 14d", days: 14 },
  { id: "30d", label: "Last 30d", days: 30 },
  { id: "90d", label: "Quarter", days: 90 },
]

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.34, bounce: 0.1 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1))
}

function toIso(d: Date): string {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, "0")
  const day = String(d.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function addDays(iso: string, delta: number): string {
  const d = parseIso(iso)
  d.setUTCDate(d.getUTCDate() + delta)
  return toIso(d)
}

function diffDays(a: string, b: string): number {
  return Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / 86400000)
}

function formatShort(iso: string): string {
  const d = parseIso(iso)
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`
}

function formatFull(iso: string): string {
  const d = parseIso(iso)
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
}

function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(Date.UTC(year, month + delta, 1))
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() }
}

function monthCells(year: number, month: number): (string | null)[] {
  const firstDow = new Date(Date.UTC(year, month, 1)).getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const cells: (string | null)[] = []
  for (let i = 0; i < firstDow; i++) cells.push(null)
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(toIso(new Date(Date.UTC(year, month, day))))
  }
  return cells
}

export function DateRangePicker({
  variant = "dual",
  selection,
  defaultSelection = "single",
  onSelectionChange,
  date: controlledDate,
  defaultDate = "2026-11-14",
  onDateChange,
  value,
  defaultValue = { start: "2026-11-05", end: "2026-11-18" },
  onChange,
  mode = "inline",
  compare: controlledCompare,
  onCompareChange,
  presets = DEFAULT_PRESETS,
  className = "",
}: DateRangePickerProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()

  const [internalSingleSel, setInternalSingleSel] = React.useState<DatePickerSelection>(defaultSelection)
  const activeSelection: DatePickerSelection = selection ?? (variant === "dual" ? "range" : internalSingleSel)
  const showSingleSwitch = variant === "single" && selection === undefined

  const [internalDate, setInternalDate] = React.useState<string>(defaultDate)
  const selectedDate = controlledDate ?? internalDate

  const [internalRange, setInternalRange] = React.useState<DateRangeValue>(defaultValue)
  const range = value ?? internalRange

  const [internalCompare, setInternalCompare] = React.useState(true)
  const isCompare = controlledCompare ?? internalCompare

  const [open, setOpen] = React.useState(mode === "inline")
  const [draftStart, setDraftStart] = React.useState<string | null>(null)
  const [hoverDay, setHoverDay] = React.useState<string | null>(null)
  const [view, setView] = React.useState(() => {
    const anchor = activeSelection === "single" ? parseIso(selectedDate) : parseIso(range.end)
    return variant === "single"
      ? { year: anchor.getUTCFullYear(), month: anchor.getUTCMonth() }
      : addMonths(anchor.getUTCFullYear(), anchor.getUTCMonth(), -1)
  })
  const [navDir, setNavDir] = React.useState<1 | -1>(1)
  const [calMode, setCalMode] = React.useState<"days" | "month" | "year">("days")
  const [pickerPane, setPickerPane] = React.useState<number>(0)
  const [yearCursor, setYearCursor] = React.useState<number>(() => {
    const startYear = view.year
    return Math.floor(startYear / 12) * 12
  })
  const [hoverYmKey, setHoverYmKey] = React.useState<string | null>(null)

  // Keep view anchored naturally when toggling between single and dual variants
  React.useEffect(() => {
    const anchor = activeSelection === "single" ? parseIso(selectedDate) : parseIso(range.end)
    setView(
      variant === "single"
        ? { year: anchor.getUTCFullYear(), month: anchor.getUTCMonth() }
        : addMonths(anchor.getUTCFullYear(), anchor.getUTCMonth(), -1),
    )
    setDraftStart(null)
  }, [variant])

  const commitDate = (iso: string) => {
    if (controlledDate === undefined) setInternalDate(iso)
    onDateChange?.(iso)
  }

  const commitRange = (next: DateRangeValue) => {
    if (!value) setInternalRange(next)
    onChange?.(next)
  }

  const toggleCompare = () => {
    const next = !isCompare
    if (controlledCompare === undefined) setInternalCompare(next)
    onCompareChange?.(next)
  }

  const applyPreset = (preset: DateRangePreset) => {
    const anchor = range.end || defaultValue.end
    const next: DateRangeValue = {
      start: addDays(anchor, -(preset.days - 1)),
      end: anchor,
    }
    setDraftStart(null)
    commitRange(next)
    const endDate = parseIso(next.end)
    setView(
      variant === "single"
        ? { year: endDate.getUTCFullYear(), month: endDate.getUTCMonth() }
        : addMonths(endDate.getUTCFullYear(), endDate.getUTCMonth(), -1),
    )
  }

  const activePresetId = React.useMemo(() => {
    const span = diffDays(range.start, range.end) + 1
    return presets.find((p) => p.days === span)?.id ?? null
  }, [range.start, range.end, presets])

  const compareRange = React.useMemo<DateRangeValue>(() => {
    const span = Math.max(1, diffDays(range.start, range.end) + 1)
    const compEnd = addDays(range.start, -1)
    const compStart = addDays(compEnd, -(span - 1))
    return { start: compStart, end: compEnd }
  }, [range.start, range.end])

  const previewRange = React.useMemo<DateRangeValue>(() => {
    if (!draftStart) return range
    const target = hoverDay ?? draftStart
    return target < draftStart ? { start: target, end: draftStart } : { start: draftStart, end: target }
  }, [draftStart, hoverDay, range])

  const onDayClick = (iso: string) => {
    if (activeSelection === "single") {
      commitDate(iso)
      return
    }
    if (!draftStart) {
      setDraftStart(iso)
      setHoverDay(iso)
      return
    }
    const next = iso < draftStart ? { start: iso, end: draftStart } : { start: draftStart, end: iso }
    setDraftStart(null)
    setHoverDay(null)
    commitRange(next)
  }

  const stepMonth = (delta: -1 | 1) => {
    setNavDir(delta)
    if (calMode === "year") {
      setYearCursor((y) => y + delta * 12)
      return
    }
    setView((prev) => addMonths(prev.year, prev.month, delta))
  }

  const openYmMode = (modeKind: "month" | "year", paneIdx: number, anchorYear: number) => {
    if (calMode === modeKind && pickerPane === paneIdx) {
      setCalMode("days")
      return
    }
    setPickerPane(paneIdx)
    if (modeKind === "year") {
      setYearCursor(Math.floor(anchorYear / 12) * 12)
    }
    setHoverYmKey(null)
    setNavDir(1)
    setCalMode(modeKind)
  }

  const jumpToMonthYear = (paneIdx: number, nextYear: number, nextMonth: number) => {
    const target = paneIdx === 0 ? { year: nextYear, month: nextMonth } : addMonths(nextYear, nextMonth, -1)
    setNavDir(target.year * 12 + target.month >= view.year * 12 + view.month ? 1 : -1)
    setView(target)
    setCalMode("days")
  }

  const visibleMonths =
    variant === "single"
      ? [view]
      : [view, addMonths(view.year, view.month, 1)]

  const showDualChrome = variant === "dual" && activeSelection === "range"
  const triggerText = activeSelection === "single" ? formatFull(selectedDate) : `${formatShort(range.start)} – ${formatShort(range.end)}`

  const panel = (
    <div
      className={`rg-drp__panel ${variant === "single" ? "rg-drp__panel--single" : ""}`}
      role="dialog"
      aria-label={variant === "single" ? "Single month date picker" : "Dual month date range calendar"}
    >
      <div className="rg-drp__top">
        <div className="rg-drp__summary">
          <span className="rg-drp__pill">
            {activeSelection === "single"
              ? formatFull(selectedDate)
              : `${formatShort(range.start)} – ${formatShort(range.end)}`}
          </span>
          <AnimatePresence initial={false}>
            {showDualChrome && isCompare && (
              <motion.span
                key="cmp-pill"
                className="rg-drp__cmp-pill"
                initial={reduce ? false : { opacity: 0, x: -4, filter: "blur(3px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -4, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                vs {formatShort(compareRange.start)} – {formatShort(compareRange.end)}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {variant === "dual" ? (
          <button
            type="button"
            role="switch"
            aria-checked={isCompare}
            className="rg-drp__compare"
            data-on={isCompare ? "on" : undefined}
            onClick={toggleCompare}
          >
            <span className="rg-drp__track" aria-hidden="true">
              <motion.span
                className="rg-drp__thumb"
                animate={{ x: isCompare ? 10 : 0 }}
                transition={reduce ? INSTANT : TRACK}
              />
            </span>
            <span>Compare</span>
          </button>
        ) : showSingleSwitch ? (
          <div className="rg-drp__sel-tabs" role="tablist" aria-label="Single month selection mode">
            {(["single", "range"] as const).map((sel) => {
              const on = activeSelection === sel
              return (
                <button
                  key={sel}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  className="rg-drp__sel-tab"
                  data-active={on ? "on" : undefined}
                  onClick={() => {
                    setInternalSingleSel(sel)
                    setDraftStart(null)
                    onSelectionChange?.(sel)
                  }}
                >
                  {on && (
                    <motion.span
                      layoutId={`rg-drp-sel-${scopeId}`}
                      className="rg-drp__sel-bg"
                      transition={reduce ? INSTANT : TRACK}
                    />
                  )}
                  <span className="rg-drp__sel-lbl">{sel === "single" ? "Date" : "Range"}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <motion.button
            type="button"
            className="rg-drp__today"
            onClick={() => {
              if (activeSelection === "single") {
                commitDate(defaultDate)
                const d = parseIso(defaultDate)
                setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() })
              } else {
                setDraftStart(null)
                commitRange(defaultValue)
                const d = parseIso(defaultValue.end)
                setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() })
              }
            }}
            whileTap={reduce ? undefined : { scale: 0.95 }}
            transition={PRESS}
          >
            Reset
          </motion.button>
        )}
      </div>

      <div className={`rg-drp__body ${variant === "single" ? "rg-drp__body--single" : ""}`}>
        {variant === "dual" && activeSelection === "range" && (
          <div className="rg-drp__presets" role="listbox" aria-label="Range presets">
            {presets.map((preset) => {
              const active = activePresetId === preset.id && !draftStart
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className="rg-drp__preset"
                  data-active={active ? "on" : undefined}
                  onClick={() => applyPreset(preset)}
                >
                  {active && (
                    <motion.span
                      layoutId={`rg-drp-preset-${scopeId}`}
                      className="rg-drp__preset-bg"
                      transition={reduce ? INSTANT : TRACK}
                    />
                  )}
                  <span className="rg-drp__preset-label">{preset.label}</span>
                </button>
              )
            })}
          </div>
        )}

        <div
          className="rg-drp__cals"
          onKeyDown={(e) => {
            if (e.key === "Escape" && calMode !== "days") {
              e.stopPropagation()
              setCalMode("days")
            }
          }}
        >
          <div className="rg-drp__cal-nav">
            <motion.button
              type="button"
              className="rg-drp__nav-btn"
              aria-label={calMode === "year" ? "Previous 12 years" : "Previous month"}
              onClick={() => stepMonth(-1)}
              whileTap={reduce ? undefined : { scale: 0.92 }}
              transition={PRESS}
            >
              ‹
            </motion.button>
            <div className={`rg-drp__month-titles ${variant === "single" ? "rg-drp__month-titles--single" : ""}`}>
              {visibleMonths.map((m, paneIdx) => {
                const isMonthOpen = calMode === "month" && pickerPane === paneIdx
                const isYearOpen = calMode === "year" && pickerPane === paneIdx
                return (
                  <div key={`${paneIdx}-${m.year}-${m.month}`} className="rg-drp__ym-group">
                    <motion.button
                      type="button"
                      className="rg-drp__ym-pill"
                      data-open={isMonthOpen ? "on" : undefined}
                      aria-expanded={isMonthOpen}
                      aria-label={`Select month${variant === "dual" ? ` (pane ${paneIdx + 1})` : ""}`}
                      onClick={() => openYmMode("month", paneIdx, m.year)}
                      whileTap={reduce ? undefined : { scale: 0.96 }}
                      transition={PRESS}
                    >
                      <span>{MONTHS[m.month]}</span>
                      <motion.svg
                        viewBox="0 0 12 12"
                        width="9"
                        height="9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        animate={{ rotate: isMonthOpen ? 180 : 0 }}
                        transition={reduce ? INSTANT : TRACK}
                        aria-hidden="true"
                      >
                        <path d="M3 4.5 6 7.5 9 4.5" />
                      </motion.svg>
                    </motion.button>

                    <motion.button
                      type="button"
                      className="rg-drp__ym-pill"
                      data-open={isYearOpen ? "on" : undefined}
                      aria-expanded={isYearOpen}
                      aria-label={`Select year${variant === "dual" ? ` (pane ${paneIdx + 1})` : ""}`}
                      onClick={() => openYmMode("year", paneIdx, m.year)}
                      whileTap={reduce ? undefined : { scale: 0.96 }}
                      transition={PRESS}
                    >
                      <span>{m.year}</span>
                      <motion.svg
                        viewBox="0 0 12 12"
                        width="9"
                        height="9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        animate={{ rotate: isYearOpen ? 180 : 0 }}
                        transition={reduce ? INSTANT : TRACK}
                        aria-hidden="true"
                      >
                        <path d="M3 4.5 6 7.5 9 4.5" />
                      </motion.svg>
                    </motion.button>
                  </div>
                )
              })}
            </div>
            <motion.button
              type="button"
              className="rg-drp__nav-btn"
              aria-label={calMode === "year" ? "Next 12 years" : "Next month"}
              onClick={() => stepMonth(1)}
              whileTap={reduce ? undefined : { scale: 0.92 }}
              transition={PRESS}
            >
              ›
            </motion.button>
          </div>

          <AnimatePresence mode="popLayout" initial={false}>
            {calMode === "year" ? (
              <motion.div
                key={`year-grid-${yearCursor}`}
                className="rg-drp__ym-well"
                role="listbox"
                aria-label="Choose year"
                initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={reduce ? INSTANT : SWAP}
                onMouseLeave={() => setHoverYmKey(null)}
              >
                <div className="rg-drp__ym-bar">
                  <span className="rg-drp__ym-range">
                    {yearCursor} – {yearCursor + 11}
                  </span>
                  <button
                    type="button"
                    className="rg-drp__ym-back"
                    onClick={() => setCalMode("days")}
                  >
                    Done
                  </button>
                </div>
                <div className="rg-drp__ym-grid">
                  {Array.from({ length: 12 }, (_, idx) => yearCursor + idx).map((y) => {
                    const targetPane = visibleMonths[pickerPane] ?? visibleMonths[0]
                    const isSelected = y === targetPane.year
                    const itemKey = `y-${y}`
                    const isHighlighted = hoverYmKey ? hoverYmKey === itemKey : isSelected
                    return (
                      <motion.button
                        key={y}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className="rg-drp__ym-cell"
                        data-active={isSelected ? "on" : undefined}
                        onMouseEnter={() => setHoverYmKey(itemKey)}
                        onClick={() => jumpToMonthYear(pickerPane, y, targetPane.month)}
                        whileTap={reduce ? undefined : { scale: 0.95 }}
                        transition={PRESS}
                      >
                        {isHighlighted && (
                          <motion.span
                            layoutId={`rg-drp-ym-hl-${scopeId}`}
                            className="rg-drp__ym-hl"
                            data-selected={isSelected ? "on" : undefined}
                            transition={reduce ? INSTANT : TRACK}
                          />
                        )}
                        <span className="rg-drp__ym-lbl">{y}</span>
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>
            ) : calMode === "month" ? (
              <motion.div
                key={`month-grid-${pickerPane}`}
                className="rg-drp__ym-well"
                role="listbox"
                aria-label="Choose month"
                initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={reduce ? INSTANT : SWAP}
                onMouseLeave={() => setHoverYmKey(null)}
              >
                <div className="rg-drp__ym-bar">
                  <span className="rg-drp__ym-range">
                    {(visibleMonths[pickerPane] ?? visibleMonths[0]).year} · Month
                  </span>
                  <button
                    type="button"
                    className="rg-drp__ym-back"
                    onClick={() => setCalMode("days")}
                  >
                    Done
                  </button>
                </div>
                <div className="rg-drp__ym-grid">
                  {MONTHS.map((label, mi) => {
                    const targetPane = visibleMonths[pickerPane] ?? visibleMonths[0]
                    const isSelected = mi === targetPane.month
                    const itemKey = `m-${mi}`
                    const isHighlighted = hoverYmKey ? hoverYmKey === itemKey : isSelected
                    return (
                      <motion.button
                        key={label}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className="rg-drp__ym-cell"
                        data-active={isSelected ? "on" : undefined}
                        onMouseEnter={() => setHoverYmKey(itemKey)}
                        onClick={() => jumpToMonthYear(pickerPane, targetPane.year, mi)}
                        whileTap={reduce ? undefined : { scale: 0.95 }}
                        transition={PRESS}
                      >
                        {isHighlighted && (
                          <motion.span
                            layoutId={`rg-drp-ym-hl-${scopeId}`}
                            className="rg-drp__ym-hl"
                            data-selected={isSelected ? "on" : undefined}
                            transition={reduce ? INSTANT : TRACK}
                          />
                        )}
                        <span className="rg-drp__ym-lbl">{label}</span>
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`${variant}-${visibleMonths[0].year}-${visibleMonths[0].month}`}
                className={`rg-drp__grids ${variant === "single" ? "rg-drp__grids--single" : ""}`}
                initial={reduce ? false : { opacity: 0, x: navDir * 10, filter: "blur(3px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: navDir * -10, filter: "blur(3px)" }}
                transition={reduce ? INSTANT : SWAP}
              >
                {visibleMonths.map((m) => (
                  <div key={`${m.year}-${m.month}`} className="rg-drp__month">
                    <div className="rg-drp__weekdays">
                      {WEEKDAYS.map((w) => (
                        <span key={w}>{w}</span>
                      ))}
                    </div>
                    <div className="rg-drp__days" onMouseLeave={() => setHoverDay(null)}>
                      {monthCells(m.year, m.month).map((iso, idx) => {
                        if (!iso) return <span key={`e-${idx}`} className="rg-drp__empty" />
                        if (activeSelection === "single") {
                          const isPicked = iso === selectedDate
                          return (
                            <button
                              key={iso}
                              type="button"
                              className="rg-drp__day"
                              data-start={isPicked ? "on" : undefined}
                              aria-pressed={isPicked}
                              onClick={() => onDayClick(iso)}
                            >
                              {parseIso(iso).getUTCDate()}
                            </button>
                          )
                        }
                        const isStart = iso === previewRange.start
                        const isEnd = iso === previewRange.end
                        const inRange = iso >= previewRange.start && iso <= previewRange.end
                        const inCompare = showDualChrome && isCompare && iso >= compareRange.start && iso <= compareRange.end
                        return (
                          <button
                            key={iso}
                            type="button"
                            className="rg-drp__day"
                            data-start={isStart ? "on" : undefined}
                            data-end={isEnd ? "on" : undefined}
                            data-in={inRange && !isStart && !isEnd ? "on" : undefined}
                            data-cmp={inCompare && !inRange ? "on" : undefined}
                            aria-pressed={isStart || isEnd}
                            onMouseEnter={() => draftStart && setHoverDay(iso)}
                            onClick={() => onDayClick(iso)}
                          >
                            {parseIso(iso).getUTCDate()}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )

  if (mode === "inline") {
    return <div className={`rg-drp ${variant === "single" ? "rg-drp--single" : ""} ${className}`}>{panel}</div>
  }

  return (
    <div className={`rg-drp rg-drp--popover ${variant === "single" ? "rg-drp--single" : ""} ${className}`}>
      <motion.button
        type="button"
        className="rg-drp__trigger"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        whileTap={reduce ? undefined : { scale: 0.98 }}
        transition={PRESS}
      >
        <span>{triggerText}</span>
        {showDualChrome && isCompare && <span className="rg-drp__trig-cmp">vs prior</span>}
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="rg-drp__drop"
            initial={reduce ? false : { opacity: 0, y: 6, scale: 0.97, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98, filter: "blur(4px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {panel}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default DateRangePicker
