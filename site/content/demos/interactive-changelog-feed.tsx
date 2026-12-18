"use client"

import * as React from "react"
import { InteractiveChangelogFeed, type ChangelogRelease } from "@/components/ui/interactive-changelog-feed"

const RELEASES: ChangelogRelease[] = [
  {
    id: "r1", version: "4.2.0", dateLabel: "18 Dec 2026", tag: "minor",
    title: "Ordered waitlists and a real diff",
    summary: "Enrolment now opens in join order, and request bodies diff properly.",
    changes: [
      { kind: "added", text: "Waitlist position is shown at signup and does not move." },
      { kind: "added", text: "Split and unified request diffs with LCS alignment." },
      { kind: "fixed", text: "Pinned panels no longer stick to their own container." },
      { kind: "changed", text: "Countdown digits resolve after mount, removing the first-paint flash." },
    ],
  },
  {
    id: "r2", version: "4.1.3", dateLabel: "2 Dec 2026", tag: "patch",
    title: "Signature verification",
    changes: [
      { kind: "security", text: "HMAC comparison is now constant-time." },
      { kind: "fixed", text: "Retries respect the Retry-After header." },
    ],
  },
  {
    id: "r3", version: "4.0.0", dateLabel: "14 Nov 2026", tag: "major",
    title: "Cohorts replace drip courses",
    summary: "The biggest change we have shipped. Read the migration note before upgrading.",
    changes: [
      { kind: "added", text: "Cohort scheduling with enrolment windows." },
      { kind: "changed", text: "Lessons are long-form first; video is a block, not the frame." },
      { kind: "removed", text: "Drip sequences and the /v0/drip endpoints." },
    ],
  },
]

export function InteractiveChangelogFeedDemo() {
  return (
    <div className="demo-center">
      <InteractiveChangelogFeed releases={RELEASES} />
    </div>
  )
}

export default InteractiveChangelogFeedDemo
