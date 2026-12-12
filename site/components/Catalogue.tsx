import Link from "next/link"
import { DemoSlot } from "@/components/DemoSlot"
import { InstallCommand } from "@/components/InstallCommand"
import { ENTRIES, GITHUB } from "@/content/catalogue"

/** Landing-page catalogue. Each card links through to the full component page. */
export function Catalogue() {
  return (
    <div className="grid">
      {ENTRIES.map((e) => (
        <article className="comp" key={e.slug} id={e.slug}>
          <header className="comp__head">
            <div className="comp__title">
              <h3><Link href={`/components/${e.slug}`}>{e.title}</Link></h3>
              <span className="comp__tag">{e.category}</span>
              <Link className="comp__more" href={`/components/${e.slug}`}>Docs &rarr;</Link>
            </div>
            <p className="comp__blurb">{e.tagline} {e.why}</p>
          </header>
          <div className="comp__demo"><DemoSlot slug={e.slug} /></div>
          <InstallCommand variant="inline" command={`npx shadcn@latest add ${GITHUB}/${e.slug}`} />
        </article>
      ))}
    </div>
  )
}
