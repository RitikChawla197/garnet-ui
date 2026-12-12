import type { Metadata } from "next"
import { ENTRIES } from "@/content/catalogue"
import { ComponentsCatalog } from "@/components/ComponentsCatalog"
import { SiteFooter } from "@/components/SiteFooter"

export const metadata: Metadata = {
  title: "Components — Garnet UI",
  description:
    "Every Garnet UI component, running live. Tool calls, reasoning, citations, agent timelines, diff proposals and token meters.",
}

export default function ComponentsIndex() {
  return (
    <>
      <main className="catalog">
        <header className="catalog__head">
          <p className="catalog__eyebrow">{ENTRIES.length} live components</p>
          <h1>Everything, running live.</h1>
          <p className="catalog__lede">
            Not screenshots and not videos. Every preview below is the real component—hover a card to
            replay its entrance, interact directly, or copy the CLI command.
          </p>
        </header>

        <ComponentsCatalog />
      </main>
      <SiteFooter />
    </>
  )
}
