import * as React from "react"
import { GarnetNav } from "@/components/GarnetNav"

/**
 * Site chrome - the hatched frame, shell and nav.
 *
 * This used to decide for itself whether to render, by reading
 * usePathname and returning a bare fragment on a template showcase
 * route. That produced a different element tree depending on the route,
 * and with cacheComponents a prerender cannot know which one it will
 * be - so Next deferred the whole subtree into a hidden div and swapped
 * it in at hydration. React compared the two trees and reported a
 * mismatch on every page of the site.
 *
 * The decision is structural, not conditional: a route either sits
 * under a layout that renders chrome or it does not. So the layouts own
 * it now and this component just wraps. A template showcase route
 * (/templates/<slug>) has no such layout above it and therefore gets no
 * chrome, which is the same behaviour without the runtime branch.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="gx-frame">
      <div className="gx-shell">
        <GarnetNav />
        {children}
      </div>
    </div>
  )
}
