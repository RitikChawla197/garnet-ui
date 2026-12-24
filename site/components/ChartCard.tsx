"use client"

import * as React from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { LineChart } from "@/components/ui/line-chart"
import { BarChart } from "@/components/ui/bar-chart"
import { DonutChart } from "@/components/ui/donut-chart"
import { AreaChart } from "@/components/ui/area-chart"
import { Sparkline } from "@/components/ui/sparkline"
import { RadialGauge } from "@/components/ui/radial-gauge"
import { CalendarHeatmap } from "@/components/ui/calendar-heatmap"
import { FunnelChart } from "@/components/ui/funnel-chart"
import { ScatterPlot } from "@/components/ui/scatter-plot"
import { WaterfallChart } from "@/components/ui/waterfall-chart"
import type { ChartEntry } from "@/content/charts"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]

/* Fixed sample data, never generated. Random numbers would differ between
   server and client and break hydration. */
/* Integer-only so server and client agree exactly. Math.random would
   differ between them and break hydration; Math.sin is not guaranteed
   bit-identical across engines either. */
function demoDays(startISO: string, count: number) {
  const [y, m, d] = startISO.split("-").map(Number)
  const out: { date: string; value: number }[] = []
  let seed = 7
  for (let i = 0; i < count; i++) {
    const day = new Date(y, m - 1, d + i)
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    const r = (seed >>> 8) % 100
    const weekend = day.getDay() === 0 || day.getDay() === 6
    const v = r < (weekend ? 62 : 24) ? 0 : 1 + (r % (weekend ? 5 : 13))
    const p = (n: number) => String(n).padStart(2, "0")
    out.push({ date: `${day.getFullYear()}-${p(day.getMonth() + 1)}-${p(day.getDate())}`, value: v })
  }
  return out
}
const HEAT = demoDays("2026-06-29", 177)

const RENDERERS: Record<string, () => React.ReactNode> = {
  "radial-gauge": () => (
    <div className="rg-rgdemo">
      <RadialGauge value={94} label="Coverage" caption="%" />
      <RadialGauge value={0} label="Paid tiers" caption="%" />
      <RadialGauge value={331} min={0} max={331} label="Registry" caption="items" format={(n) => String(Math.round(n))} />
    </div>
  ),
  "waterfall-chart": () => <WaterfallChart title="ARR movement, last twelve months" unit="$" />,
  "scatter-plot": () => <ScatterPlot title="Seats by week, two acquisition paths" />,
  "funnel-chart": () => <FunnelChart title="Trial to paid, last 30 days" />,
  "calendar-heatmap": () => (
    <CalendarHeatmap values={HEAT} label="Commits" weekStart={1} />
  ),
  "area-chart": () => (
    <AreaChart
      labels={MONTHS}
      series={[
        { name: "Components", values: [60, 92, 128, 150, 186, 212, 240, 266] },
        { name: "Illustrations", values: [0, 0, 6, 14, 22, 31, 39, 46] },
        { name: "Blocks", values: [0, 0, 0, 0, 2, 6, 10, 13] },
      ]}
      format={(n) => String(Math.round(n))}
    />
  ),
  /* Shown as a row, because one sparkline on its own is not what a
     sparkline is for - they earn their keep next to a number. */
  "sparkline": () => (
    <div className="rg-spdemo">
      {[
        { k: "Installs", v: "12.4k", d: [8, 11, 9, 14, 13, 18, 22, 21, 27, 31] },
        { k: "Sessions", v: "8.1k", d: [20, 18, 19, 15, 16, 12, 13, 11, 9, 10] },
        { k: "Retention", v: "64%", d: [40, 41, 41, 43, 42, 44, 46, 45, 47, 49] },
      ].map((r) => (
        <div key={r.k} className="rg-spdemo__row">
          <span className="rg-spdemo__k">{r.k}</span>
          <Sparkline values={r.d} label={r.k} />
          <span className="rg-spdemo__v">{r.v}</span>
        </div>
      ))}
    </div>
  ),
  "line-chart": () => (
    <LineChart
      labels={MONTHS}
      area
      series={[
        { name: "Installs", values: [120, 180, 240, 220, 310, 420, 480, 610] },
        { name: "Returning", values: [40, 70, 110, 140, 160, 210, 260, 330] },
      ]}
      format={(n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(Math.round(n)))}
    />
  ),
  "bar-chart": () => (
    <BarChart
      labels={["Components", "Blocks", "Charts", "Illustrations", "Backgrounds"]}
      series={[{ name: "Shipped", values: [266, 13, 7, 46, 10] }]}
      format={(n) => String(Math.round(n))}
    />
  ),
  "donut-chart": () => (
    <DonutChart
      slices={[
        { name: "Components", value: 266 },
        { name: "Illustrations", value: 46 },
        { name: "Templates", value: 25 },
        { name: "Blocks", value: 13 },
      ]}
      centerSub="registry items"
      format={(n) => String(Math.round(n))}
    />
  ),
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function ChartCard({
  entry,
  index,
  href,
  full,
}: {
  entry: ChartEntry
  index: number
  href?: string
  full?: boolean
}) {
  const reduce = useReducedMotion()
  const render = RENDERERS[entry.registryName]

  if (full) return <div className="cht-card" data-full>{render?.()}</div>

  return (
    <motion.figure
      className="cht-card"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2, margin: "0px 0px 10% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.42, ease: EASE, delay: index * 0.07 }}
    >
      {/* The chart stays interactive, so the overlay link lives in the
          caption and spreads with a pseudo-element rather than wrapping it. */}
      <div className="cht-card__stage">{render?.()}</div>
      <figcaption className="cht-card__cap">
        <h3>{href ? <Link href={href} className="cht-card__overlay">{entry.title}</Link> : entry.title}</h3>
        <p>{entry.tagline}</p>
      </figcaption>
    </motion.figure>
  )
}
