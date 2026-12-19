"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { GarnetNav } from "@/components/GarnetNav"

/**
 * Site chrome — the hatched frame, shell and nav.
 *
 * A template detail route (/templates/<slug>) is a full-page showcase: the
 * whole point is to see it exactly as it would look deployed, so it gets no
 * chrome at all. The /templates index is an ordinary site page and keeps it.
 *
 * usePathname resolves during SSR too, so the server and client agree and
 * this introduces no hydration mismatch.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? ""
  const isTemplateShowcase = /^\/templates\/[^/]+/.test(path)

  if (isTemplateShowcase) return <>{children}</>

  return (
    <div className="gx-frame">
      <div className="gx-shell">
        <GarnetNav />
        {children}
      </div>
    </div>
  )
}
