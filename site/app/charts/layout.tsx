import { SiteChrome } from "@/components/SiteChrome"

/** Chrome lives on the layout, not on a runtime pathname check. */
export default function ChartsLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>
}
