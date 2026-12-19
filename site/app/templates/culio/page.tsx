import type { Metadata } from "next"

import { CulioComingSoonTemplate } from "@/components/templates/culio-coming-soon"

export const metadata: Metadata = {
  title: "Culio — Coming Soon — Garnet UI",
  description:
    "A single-screen coming-soon page composed from Garnet components: a hatched technical frame with corner registration marks, a tightly set headline, inline waitlist capture and a claimed-spots counter.",
}

export default function CulioComingSoonPage() {
  return <CulioComingSoonTemplate />
}
