"use client"

import * as React from "react"
import "./comparison-table.css"

export interface CompareRow {
  label: string
  /** One value per column, in column order. true/false render as marks. */
  values: (boolean | string)[]
}

export interface ComparisonTableProps {
  title?: string
  columns?: string[]
  /** Index of the column that is you. Accented, and announced as such. */
  highlight?: number
  rows?: CompareRow[]
  className?: string
}

const COLUMNS = ["Garnet", "Typical pro tier", "Headless kit"]
const ROWS: CompareRow[] = [
  { label: "Price", values: ["Free", "$199–$299", "Free"] },
  { label: "You own the source", values: [true, true, false] },
  { label: "Animation included", values: [true, true, false] },
  { label: "Runtime dependency", values: ["None", "None", "Required"] },
  { label: "Components behind a paywall", values: ["None", "Most", "None"] },
  { label: "Styling included", values: [true, true, false] },
  { label: "Keyboard operable throughout", values: [true, "Varies", true] },
]

function Mark({ on }: { on: boolean }) {
  return (
    <>
      <svg viewBox="0 0 16 16" aria-hidden="true" className={on ? "rg-cmp__yes" : "rg-cmp__no"}>
        {on ? (
          <path d="M3.5 8.5 L6.5 11.5 L12.5 4.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M5 5 L11 11 M11 5 L5 11" fill="none" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
      {/* The mark is a picture; the word is what gets read out. */}
      <span className="rg-sr">{on ? "Yes" : "No"}</span>
    </>
  )
}

export function ComparisonTable({
  title = "What you give up by not paying",
  columns = COLUMNS,
  highlight = 0,
  rows = ROWS,
  className,
}: ComparisonTableProps) {
  return (
    <section className={["rg-cmp", className].filter(Boolean).join(" ")}>
      <h2 className="rg-cmp__title">{title}</h2>

      <div className="rg-cmp__scroll">
        {/**
         * A real table. The common version of this section is a grid of
         * divs, which leaves a screen reader with no way to say which
         * column a cell belongs to - and a comparison table where you
         * cannot tell which column you are in is not a comparison.
         */}
        <table>
          <caption className="rg-sr">
            {title}. {columns[highlight]} is this product.
          </caption>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              {columns.map((c, i) => (
                <th key={c} scope="col" data-hl={i === highlight || undefined}>
                  {c}
                  {i === highlight ? <span className="rg-sr"> (this product)</span> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                {/* row scope, so each value is announced with its feature */}
                <th scope="row">{r.label}</th>
                {r.values.map((v, i) => (
                  <td key={`${r.label}-${i}`} data-hl={i === highlight || undefined}>
                    {typeof v === "boolean" ? <Mark on={v} /> : v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ComparisonTable
