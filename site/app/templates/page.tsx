import type { Metadata } from "next"
import { TemplateCard } from "@/components/TemplateCard"
import { SiteFooter } from "@/components/SiteFooter"
import { TEMPLATES } from "@/content/templates"
import { ENTRIES } from "@/content/catalogue"

export const metadata: Metadata = {
  title: "Templates — Garnet UI",
  description:
    "Full pages assembled from Garnet components. Install one with the shadcn CLI and own every file.",
}

export default function TemplatesIndex() {
  return (
    <>
      <main className="catalog">
        <header className="catalog__head">
          <p className="catalog__eyebrow">Templates</p>
          <h1>Whole pages, same rules.</h1>
          <p className="catalog__lede">
            Each one is assembled from the same {ENTRIES.length} components in the catalogue — no
            bespoke markup hiding underneath. Install it, open the file, change anything.
          </p>
        </header>

        <div className="tpls">
          {TEMPLATES.map((t, i) => (
            <TemplateCard key={t.slug} template={t} index={i} />
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
