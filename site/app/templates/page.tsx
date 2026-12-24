import type { Metadata } from "next"
import { TemplateCard } from "@/components/TemplateCard"
import { GarnetFooter } from "@/components/GarnetFooter"
import { TEMPLATES } from "@/content/templates"
import { ENTRIES } from "@/content/catalogue"
import { SiteChrome } from "@/components/SiteChrome"

export const metadata: Metadata = {
  title: "Templates — Garnet UI",
  description:
    "Full pages assembled from Garnet components. Install one with the shadcn CLI and own every file.",
}

function TemplatesIndexContent() {
  return (
    <>
      <main className="catalog">
        <header className="gx-page__head">
          <div className="gx-wrap">
            <div className="gx-sec__head">
              <div>
                
                <h1 className="gx-sec__title">
                  Whole pages, <b>same rules.</b>
                </h1>
              </div>
              <p className="gx-sec__aside">
                Each one is assembled from the same components in the
                catalogue — no bespoke markup hiding underneath. Install it, open the file,
                change anything.
              </p>
            </div>
          </div>
        </header>

        <div className="tpls">
          {TEMPLATES.map((t, i) => (
            <TemplateCard key={t.slug} template={t} index={i} />
          ))}
        </div>
      </main>
      <GarnetFooter />
    </>
  )
}

export default function TemplatesIndex() {
  return (
    <SiteChrome>
      <TemplatesIndexContent />
    </SiteChrome>
  )
}
