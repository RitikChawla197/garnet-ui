import type { Metadata } from "next"

import { MeetingIqSalesAiTemplate } from "@/components/templates/meetingiq-sales-ai"

export const metadata: Metadata = {
  title: "MeetingIQ — Sales AI Beta — Garnet UI",
  description:
    "A pale-blue sales-AI beta landing page composed from Garnet components: pill navbar, an inline waitlist capture in the fold, a three-step auto-advancing explainer, benefit grid, reviews and FAQ.",
}

export default function MeetingIqSalesAiPage() {
  return <MeetingIqSalesAiTemplate />
}
