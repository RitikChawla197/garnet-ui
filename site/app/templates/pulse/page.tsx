import type { Metadata } from "next"

import { PulseChangelogHubTemplate } from "@/components/templates/pulse-changelog-hub"

export const metadata: Metadata = {
  title: "Pulse — Changelog & Release Hub — Garnet UI",
  description:
    "Public changelog and roadmap composed from Garnet components: a filterable release feed, a votable roadmap board, a milestone beam timeline and a sticky page tracker.",
}

export default function PulseChangelogHubPage() {
  return <PulseChangelogHubTemplate />
}
