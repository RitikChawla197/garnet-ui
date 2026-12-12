"use client"

import { usePathname } from "next/navigation"
import { RouteFade } from "@/components/Motion"

export function DocsTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return <RouteFade routeKey={pathname}>{children}</RouteFade>
}
