"use client"

import * as React from "react"
import {
  SpringIllustration,
  type SpringPlay,
  type SpringScene,
} from "@/components/ui/spring-illustration"
import {
  EmptyIllustration,
  type EmptyScene,
} from "@/components/ui/empty-illustration"
import {
  FlowIllustration,
  type FlowScene,
} from "@/components/ui/flow-illustration"
import {
  StackIllustration,
  type StackScene,
} from "@/components/ui/stack-illustration"
import {
  FieldIllustration,
  type FieldShape,
} from "@/components/ui/field-illustration"
import {
  PulseIllustration,
  type PulseScene,
} from "@/components/ui/pulse-illustration"
import {
  ReelIllustration,
  type ReelName,
} from "@/components/ui/reel-illustration"
import {
  WaveIllustration,
  type WaveScene,
} from "@/components/ui/wave-illustration"

/**
 * Each set brings its own component, so the gallery and the scene page both
 * look the renderer up by set slug rather than assuming every illustration is
 * a SpringIllustration. Shared from one place so the two cannot drift.
 * Adding a set means adding one line here.
 */
export const ILLUSTRATION_RENDERERS: Record<
  string,
  (scene: string, size: number, play: SpringPlay) => React.ReactNode
> = {
  "spring-scenes": (scene, size, play) => (
    <SpringIllustration scene={scene as SpringScene} size={size} play={play} />
  ),
  "empty-scenes": (scene, size, play) => (
    <EmptyIllustration scene={scene as EmptyScene} size={size} play={play} />
  ),
  "flow-scenes": (scene, size, play) => (
    <FlowIllustration scene={scene as FlowScene} size={size} play={play} />
  ),
  "stack-scenes": (scene, size, play) => (
    <StackIllustration scene={scene as StackScene} size={size} play={play} />
  ),
  /* Takes a shape rather than a scene: this set is a sampled field, not a
     drawn picture. The gallery's vocabulary is the same either way. */
  "field-scenes": (scene, size, play) => (
    <FieldIllustration shape={scene as FieldShape} size={size} play={play} />
  ),
  "pulse-scenes": (scene, size, play) => (
    <PulseIllustration scene={scene as PulseScene} size={size} play={play} />
  ),
  /* Reels are 16:10 and size is their height, so they are handed a smaller
     number than the square sets to land on the same card width. */
  "reel-scenes": (scene, size, play) => (
    <ReelIllustration reel={scene as ReelName} size={Math.round(size * 0.74)} play={play} />
  ),
  "wave-scenes": (scene, size, play) => (
    <WaveIllustration scene={scene as WaveScene} size={size} play={play} />
  ),
}
