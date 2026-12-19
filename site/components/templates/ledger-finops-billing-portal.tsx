"use client"

import * as React from "react"
import "./ledger-finops-billing-portal.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { LiveValuePulse } from "@/components/ui/live-value-pulse"
import { AnimatedSparkline } from "@/components/ui/animated-sparkline"
import { BudgetBurnForecast, type BurnPoint } from "@/components/ui/budget-burn-forecast"
import { CostUsageDashboard, type CostBreakdownItem } from "@/components/ui/cost-usage-dashboard"
import { PivotTable, type PivotRecord } from "@/components/ui/pivot-table"
import { RenewalLedgerCalendar, type RenewalEvent } from "@/components/ui/renewal-ledger-calendar"
import { UsagePricingCard } from "@/components/ui/usage-pricing-card"
import { InteractiveRoiCalculator, type RoiInput, type RoiOutput } from "@/components/ui/interactive-roi-calculator"
import { QuotaRateLimit } from "@/components/ui/quota-rate-limit"
import { DataGrid } from "@/components/ui/data-grid"

/* --------------------------------------------------------------------- data */

/** Cumulative inference spend, stepping up after the tenth of the month. */
const BURN: BurnPoint[] = (() => {
  const out: BurnPoint[] = []
  let total = 0
  for (let d = 1; d <= 19; d++) {
    total += d > 10 ? 486 : 318
    out.push({ label: String(d), spend: Math.round(total) })
  }
  return out
})()

const COSTS: CostBreakdownItem[] = [
  { id: "c1", label: "Platform", dimension: "team", spend7d: 412, spend30d: 1680, calls: 148_200 },
  { id: "c2", label: "Support AI", dimension: "team", spend7d: 286, spend30d: 1140, calls: 96_400 },
  { id: "c3", label: "Research", dimension: "team", spend7d: 171, spend30d: 702, calls: 21_900 },
  { id: "c4", label: "apex-large", dimension: "model", spend7d: 520, spend30d: 2080, calls: 118_000 },
  { id: "c5", label: "apex-small", dimension: "model", spend7d: 214, spend30d: 884, calls: 204_600 },
  { id: "c6", label: "embed-v3", dimension: "model", spend7d: 135, spend30d: 558, calls: 412_000 },
  { id: "c7", label: "ada@acme.dev", dimension: "user", spend7d: 96, spend30d: 384, calls: 18_400 },
  { id: "c8", label: "ci-runner", dimension: "user", spend7d: 318, spend30d: 1290, calls: 162_000 },
]

const PIVOT: PivotRecord[] = [
  { region: "us-east", team: "Platform", model: "apex-large", spend: 820, runs: 41_200 },
  { region: "us-east", team: "Support AI", model: "apex-small", spend: 410, runs: 96_800 },
  { region: "us-east", team: "Research", model: "embed-v3", spend: 162, runs: 180_400 },
  { region: "eu-west", team: "Platform", model: "apex-large", spend: 640, runs: 32_100 },
  { region: "eu-west", team: "Support AI", model: "apex-large", spend: 390, runs: 19_600 },
  { region: "eu-west", team: "Research", model: "apex-small", spend: 208, runs: 52_300 },
  { region: "ap-south", team: "Platform", model: "embed-v3", spend: 118, runs: 142_000 },
  { region: "ap-south", team: "Support AI", model: "apex-small", spend: 174, runs: 44_900 },
]

const RENEWALS: RenewalEvent[] = [
  { day: 3, title: "Seat true-up", amount: "$288", tone: "accent" },
  { day: 9, title: "Inference overage", amount: "$412", tone: "warn" },
  { day: 18, title: "Scale plan", amount: "$1,440", tone: "ok" },
  { day: 24, title: "Support add-on", amount: "$240", tone: "accent" },
  { day: 29, title: "Storage", amount: "$96", tone: "ok" },
]

const INVOICE_COLUMNS = [
  { key: "invoice" as const, label: "Invoice", sortable: true },
  { key: "period" as const, label: "Period", sortable: true },
  { key: "amount" as const, label: "Amount", align: "right" as const, sortable: true },
  { key: "status" as const, label: "Status", sortable: true },
  { key: "due" as const, label: "Due", align: "right" as const, sortable: true },
]

const INVOICE_ROWS = [
  { id: "v1", invoice: "INV-2041", period: "Dec 2026", amount: "$2,476", status: "open", due: "2 Jan" },
  { id: "v2", invoice: "INV-2028", period: "Nov 2026", amount: "$2,188", status: "paid", due: "2 Dec" },
  { id: "v3", invoice: "INV-2014", period: "Oct 2026", amount: "$1,942", status: "paid", due: "2 Nov" },
  { id: "v4", invoice: "INV-1998", period: "Sep 2026", amount: "$2,310", status: "paid", due: "2 Oct" },
  { id: "v5", invoice: "INV-1981", period: "Aug 2026", amount: "$1,760", status: "paid", due: "2 Sep" },
]

const ROI_INPUTS: RoiInput[] = [
  { id: "seats", label: "Seats", min: 1, max: 200, value: 24 },
  { id: "hours", label: "Hours saved per person weekly", min: 0, max: 20, step: 0.5, value: 3.5, unit: "hrs" },
  { id: "rate", label: "Loaded hourly cost", min: 20, max: 200, step: 5, value: 65, prefix: "$" },
]

function roi(v: Record<string, number>): RoiOutput[] {
  const saving = v.seats * v.hours * v.rate * 46
  const cost = v.seats * 24 * 12
  const net = saving - cost
  const multiple = cost > 0 ? saving / cost : 0
  const payback = saving > 0 ? (cost / saving) * 365 : 0
  const money = (n: number) => (n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(1)}M` : `$${Math.round(n / 1000)}k`)
  return [
    { label: "Net annual return", value: money(net), emphasis: true, hint: `${multiple.toFixed(1)}x licence cost` },
    { label: "Hours recovered", value: Math.round(v.seats * v.hours * 46).toLocaleString("en-US"), hint: "per year" },
    { label: "Licence cost", value: money(cost), hint: `${v.seats} seats` },
    { label: "Payback", value: payback < 1 ? "<1 day" : `${Math.round(payback)} days`, tone: payback <= 60 ? "positive" : "default" },
  ]
}

type Tab = "overview" | "breakdown" | "invoices" | "plan"

/* ----------------------------------------------------------------- template */

export function LedgerFinopsBillingPortalTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [tab, setTab] = React.useState<Tab>("overview")
  const [railOpen, setRailOpen] = React.useState(true)

  return (
    <div className="gt-ldg" data-theme="dark">
      <h1 className="gt-ldg__sr-title">Ledger — FinOps and billing portal</h1>
      {/* ------------------------------------------------------------ top */}
      <header className="gt-ldg__top">
        <div className="gt-ldg__top-left">
          <button
            type="button"
            className="gt-ldg__icon"
            aria-label={railOpen ? "Hide side panel" : "Show side panel"}
            aria-expanded={railOpen}
            onClick={() => setRailOpen((v) => !v)}
          >
            <span className="gt-ldg__icon-bars" aria-hidden />
          </button>
          <span className="gt-ldg__brand">
            <span className="gt-ldg__brand-mark" aria-hidden />
            Ledger
          </span>
          <span className="gt-ldg__period">December 2026 · day 19 of 31</span>
        </div>

        <div className="gt-ldg__top-right">
          <span className="gt-ldg__flag" data-tone="warn">
            Forecast over budget
          </span>
          <button type="button" className="gt-ldg__btn">Export</button>
          <button type="button" className="gt-ldg__btn gt-ldg__btn--primary">Pay invoice</button>
        </div>
      </header>

      {/* ---------------------------------------------------------- meters */}
      <section className="gt-ldg__meters" aria-label="Live figures">
        <LiveValuePulse label="Spend today" value={418} prefix="$" trendTone="delta" />
        <LiveValuePulse label="Calls / min" value={2140} trendTone="accent" />
        <LiveValuePulse label="Cost / 1k calls" value={0.42} prefix="$" decimals={2} trendTone="delta" />
        <div className="gt-ldg__spark">
          <AnimatedSparkline label="Inference spend" unit="$/min" intervalMs={1100} />
        </div>
      </section>

      {/* ----------------------------------------------------------- body */}
      <div className="gt-ldg__body">
        <main className="gt-ldg__main">
          <div className="gt-ldg__tabs" role="tablist" aria-label="Billing view">
            {(
              [
                ["overview", "Overview"],
                ["breakdown", "Breakdown"],
                ["invoices", "Invoices"],
                ["plan", "Plan & ROI"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className="gt-ldg__tab"
                data-on={tab === id ? "true" : "false"}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="gt-ldg__stage">
            {tab === "overview" && (
              <div className="gt-ldg__stack">
                <BudgetBurnForecast budget={12000} points={BURN} periodLength={31} title="Inference spend" />
                <div className="gt-ldg__panel">
                  <div className="gt-ldg__panel-head">Cost by dimension</div>
                  <CostUsageDashboard items={COSTS} budget7d={900} budget30d={3600} alertThresholdPct={80} />
                </div>
              </div>
            )}

            {tab === "breakdown" && (
              <div className="gt-ldg__stack">
                <p className="gt-ldg__note">
                  Pivot the same records by region, team or model. Spend and run count are both available as the measure.
                </p>
                <PivotTable records={PIVOT} defaultRowDim="team" defaultColDim="region" defaultMeasure="spend" />
              </div>
            )}

            {tab === "invoices" && (
              <div className="gt-ldg__stack">
                <div className="gt-ldg__panel">
                  <div className="gt-ldg__panel-head">Invoices</div>
                  <DataGrid columns={INVOICE_COLUMNS} rows={INVOICE_ROWS} height={210} exportFilename="ledger-invoices.csv" />
                </div>
                <RenewalLedgerCalendar monthLabel="December 2026" events={RENEWALS} startOffset={2} daysInMonth={31} />
              </div>
            )}

            {tab === "plan" && (
              <div className="gt-ldg__stack">
                <div className="gt-ldg__cols">
                  <UsagePricingCard
                    tierName="Scale"
                    badge="Current"
                    baseMonthly={240}
                    perSeatMonthly={24}
                    annualDiscountPct={20}
                    minSeats={1}
                    maxSeats={200}
                    defaultSeats={24}
                    ctaLabel="Change plan"
                  />
                  <InteractiveRoiCalculator
                    inputs={ROI_INPUTS}
                    compute={roi}
                    title="What it is worth"
                    note="Assumes 46 working weeks. Swap the compute function for your own model."
                  />
                </div>
              </div>
            )}
          </div>
        </main>

        <AnimatePresence initial={false}>
          {railOpen && (
            <motion.aside
              className="gt-ldg__rail"
              initial={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { width: 320, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 340, damping: 34 }}
            >
              <div className="gt-ldg__rail-in">
                <div className="gt-ldg__panel-head">
                  <span>Rate limits</span>
                  <span className="gt-ldg__count">live</span>
                </div>
                <div className="gt-ldg__rail-body">
                  <QuotaRateLimit
                    limit={120}
                    defaultRemaining={34}
                    resetSeconds={45}
                    scopeLabel="orb_live_…a91f"
                    fallbackRoute="cached responses"
                  />
                  <div className="gt-ldg__panel">
                    <div className="gt-ldg__panel-head">This month</div>
                    <RenewalLedgerCalendar monthLabel="Dec 2026" events={RENEWALS.slice(0, 3)} startOffset={2} daysInMonth={31} />
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default LedgerFinopsBillingPortalTemplate
