import type { Metadata } from "next"

import { ZelDesignerPortfolioTemplate } from "@/components/templates/zel-designer-portfolio"

export const metadata: Metadata = {
  title: "Zel — Freelance Designer Portfolio — Garnet UI",
  description:
    "A monochrome freelance designer portfolio composed from Garnet components: pill navbar, oversized name marquee, character-by-character scroll reveal, a project index with pointer-tracking previews and a numbered quote carousel.",
}

export default function ZelDesignerPortfolioPage() {
  return <ZelDesignerPortfolioTemplate />
}
