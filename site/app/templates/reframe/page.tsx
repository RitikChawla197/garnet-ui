import type { Metadata } from "next"

import { ReframeAgencyStudioTemplate } from "@/components/templates/reframe-agency-studio"

export const metadata: Metadata = {
  title: "Reframe — Agency & Product Studio — Garnet UI",
  description:
    "A light-themed agency studio landing page composed from Garnet components: rolling letter buttons, a logo wall, testimonial marquee, service grid, outcome-led case studies, pricing and a numbered enquiry form.",
}

export default function ReframeAgencyStudioPage() {
  return <ReframeAgencyStudioTemplate />
}
