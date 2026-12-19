import type { Metadata } from "next"

import { GalileoFintechWaitlistTemplate } from "@/components/templates/galileo-fintech-waitlist"

export const metadata: Metadata = {
  title: "Galileo — Fintech Waitlist — Garnet UI",
  description:
    "A light fintech waitlist page composed from Garnet components: avatar social proof, a hand-drawn scribble around the headline, inline email capture, alternating feature rows, a bento grid and an FAQ.",
}

export default function GalileoFintechWaitlistPage() {
  return <GalileoFintechWaitlistTemplate />
}
