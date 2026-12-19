import type { Metadata } from "next"

import { LightboxAiStudioTemplate } from "@/components/templates/lightbox-ai-studio"

export const metadata: Metadata = {
  title: "Lightbox — Custom AI Studio — Garnet UI",
  description:
    "An AI studio landing page composed from Garnet components: an aurora hero in a dark zone over a light body, an angled case-study wall, alternating service rows, a client wall and a searchable FAQ.",
}

export default function LightboxAiStudioPage() {
  return <LightboxAiStudioTemplate />
}
