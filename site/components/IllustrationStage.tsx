"use client"

import * as React from "react"
import { ILLUSTRATION_RENDERERS } from "@/components/illustrationRenderers"
import type { SpringPlay } from "@/components/ui/spring-illustration"

const MODES: { id: SpringPlay; label: string }[] = [
  { id: "loop", label: "loop" },
  { id: "inView", label: "in view" },
  { id: "hover", label: "hover" },
]

export function IllustrationStage({
  setSlug,
  sceneId,
  size = 240,
}: {
  setSlug: string
  sceneId: string
  size?: number
}) {
  const [play, setPlay] = React.useState<SpringPlay>("loop")
  const [run, setRun] = React.useState(0)
  const render = ILLUSTRATION_RENDERERS[setSlug]

  return (
    <div className="ill-stage">
      <div className="ill-stage__art">
        {/* Remounting on mode or replay is deliberate: the in-view pass only
            fires once per mount, so without it "replay" would do nothing. */}
        <React.Fragment key={`${play}-${run}`}>
          {render ? render(sceneId, size, play) : null}
        </React.Fragment>
      </div>

      <div className="ill-stage__ctl">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={play === m.id}
            data-on={play === m.id || undefined}
            onClick={() => setPlay(m.id)}
          >
            {m.label}
          </button>
        ))}
        <button type="button" onClick={() => setRun((r) => r + 1)}>
          replay
        </button>
      </div>
    </div>
  )
}
