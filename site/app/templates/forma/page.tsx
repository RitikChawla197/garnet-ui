import type { Metadata } from "next"

import { FormaEditorialLaunchTemplate } from "@/components/templates/forma-editorial-launch"

export const metadata: Metadata = {
  title: "Forma — Editorial Launch & Waitlist — Garnet UI",
  description:
    "Pre-launch and waitlist page composed from Garnet components: constellation hero, flip-clock countdown, scratch-to-reveal invite code, instructor application stepper and pricing.",
}

export default function FormaEditorialLaunchPage() {
  return <FormaEditorialLaunchTemplate />
}
