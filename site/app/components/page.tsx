import type { Metadata } from "next"
import { ENTRIES } from "@/content/catalogue"
import { ComponentsCatalog } from "@/components/ComponentsCatalog"
import { GarnetFooter } from "@/components/GarnetFooter"

export const metadata: Metadata = {
  title: "Components — Garnet UI",
  description:
    "Every Garnet UI component, running live. Tool calls, reasoning, citations, agent timelines, diff proposals and token meters.",
}

export default function ComponentsIndex() {
  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                <span className="gx-label">{ENTRIES.length} components</span>
                <h1 className="gx-sec__title">
                  Everything, <b>running live.</b>
                </h1>
              </div>
              <p className="gx-sec__aside">
                Not screenshots and not videos. Every preview below is the real component —
                hover a card to replay its entrance, interact directly, or copy the CLI command.
              </p>
            </div>
          </div>
        </header>

        <ComponentsCatalog />
      </main>
      <GarnetFooter />
    </>
  )
}
