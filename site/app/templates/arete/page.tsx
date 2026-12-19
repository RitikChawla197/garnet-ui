import type { Metadata } from "next"

import { AreteCreativeDeveloperTemplate } from "@/components/templates/arete-creative-developer"

export const metadata: Metadata = {
  title: "Arete — Creative Developer Portfolio — Garnet UI",
  description:
    "A dark maximalist freelance portfolio composed from Garnet components: a now-creating ticker, oversized uppercase hero, counted stats, numbered services, outcome-led projects, a marquee call-to-action band and a floating intro bubble.",
}

export default function AreteCreativeDeveloperPage() {
  return <AreteCreativeDeveloperTemplate />
}
