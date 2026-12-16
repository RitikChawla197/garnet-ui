import { CatalogueSidebar } from "@/components/CatalogueSidebar"
import { DocsTransition } from "@/components/DocsTransition"
import { MobileDocsDrawer } from "@/components/MobileDocsDrawer"

/** A component is open, so the full catalogue comes along the left. */
export default function ComponentDetailLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="docs">
      <aside className="docs__side">
        <CatalogueSidebar />
      </aside>
      <div className="docs__main">
        <MobileDocsDrawer />
        <DocsTransition>{children}</DocsTransition>
      </div>
    </div>
  )
}
