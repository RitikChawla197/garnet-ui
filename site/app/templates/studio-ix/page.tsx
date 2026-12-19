import type { Metadata } from "next"

import { StudioIxMvpStudioTemplate } from "@/components/templates/studio-ix-mvp-studio"

export const metadata: Metadata = {
  title: "Studio IX — MVP Studio — Garnet UI",
  description:
    "A dark MVP studio landing page composed from Garnet components: a capsule-highlighted headline, counted figures, a six-week milestone timeline, outcome-led projects, numbered services, pricing and FAQ.",
}

export default function StudioIxMvpStudioPage() {
  return <StudioIxMvpStudioTemplate />
}
