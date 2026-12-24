import { SiteChrome } from "@/components/SiteChrome"

/** The index is full-width and the detail pages add their own sidebar;
 *  both still sit inside the site chrome. */
export default function ComponentsLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>
}
