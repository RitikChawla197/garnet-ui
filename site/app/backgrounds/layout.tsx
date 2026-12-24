import { SiteChrome } from "@/components/SiteChrome"

/** Chrome lives on the layout, not on a runtime pathname check. */
export default function BackgroundsLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>
}
