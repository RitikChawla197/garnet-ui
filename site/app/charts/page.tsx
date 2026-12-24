import type { Metadata } from "next"
import { GarnetFooter } from "@/components/GarnetFooter"
import { ChartCard } from "@/components/ChartCard"
import { CHARTS } from "@/content/charts"

export const metadata: Metadata = {
  title: "Charts — Garnet UI",
  description:
    "Charts as plain SVG with no charting dependency, each one repeated as a hidden data table so it is readable without sight.",
}

export default function ChartsIndex() {
  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <h1 className="gx-sec__title">
                  Charts you can <b>read without seeing.</b>
                </h1>
              </div>
              <p className="gx-sec__aside">
                Plain SVG, no charting dependency. Every one is repeated as a
                visually hidden table, because a chart is otherwise the one UI
                element that is completely invisible to a screen reader.
              </p>
            </div>
          </div>
        </header>

        <div className="gx-wrap">
          <div className="cht-gal">
            {CHARTS.map((c, i) => (
              <ChartCard key={c.slug} entry={c} index={i} href={`/charts/${c.slug}`} />
            ))}
          </div>
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}
