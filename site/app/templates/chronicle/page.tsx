import type { Metadata } from "next"

import { ChronicleCreativePortfolioTemplate } from "@/components/templates/chronicle-creative-portfolio"

export const metadata: Metadata = {
  title: "Chronicle — Creative Portfolio & Studio — Garnet UI",
  description:
    "Portfolio and studio page for a design practice, composed from Garnet components: angled media wall, pinned process panels, sticky case studies and a kinetic CTA.",
}

export default function ChronicleCreativePortfolioPage() {
  return <ChronicleCreativePortfolioTemplate />
}
