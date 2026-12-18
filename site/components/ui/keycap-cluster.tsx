"use client"

import * as React from "react"
import "./keycap-cluster.css"
import { motion, useReducedMotion } from "motion/react"

export interface KeycapClusterProps {
  /** Keys in the shortcut, in order. e.g. ["Shift", "Alt", "C"] */
  keys: string[]
  /** Separator between caps. Defaults to none (caps sit in a row). */
  separator?: string
  /** Size of the caps. */
  size?: "sm" | "md" | "lg"
  /**
   * Light a cap while its real key is held down. Off by default — only turn
   * it on where the shortcut is genuinely live on the page.
   */
  live?: boolean
  /** Fired when the full combination is pressed, if live. */
  onTrigger?: () => void
  className?: string
}

/** What a key name looks like on a cap. ⌘ on Mac, Ctrl elsewhere. */
const GLYPHS: Record<string, string> = {
  cmd: "⌘", meta: "⌘", command: "⌘",
  shift: "⇧", alt: "⌥", option: "⌥",
  ctrl: "⌃", control: "⌃",
  enter: "↵", return: "↵",
  backspace: "⌫", delete: "⌦",
  tab: "⇥", esc: "⎋", escape: "⎋",
  up: "↑", down: "↓", left: "←", right: "→",
  space: "␣",
}

const glyphFor = (k: string) => GLYPHS[k.toLowerCase()] ?? (k.length === 1 ? k.toUpperCase() : k)

/** Normalise a KeyboardEvent into the names this component uses. */
function heldNames(e: KeyboardEvent): string[] {
  const out: string[] = []
  if (e.shiftKey) out.push("shift")
  if (e.altKey) out.push("alt")
  if (e.ctrlKey) out.push("ctrl")
  if (e.metaKey) out.push("cmd")
  const k = e.key.toLowerCase()
  if (!["shift", "alt", "control", "meta"].includes(k)) out.push(k)
  return out
}

/**
 * Keycap Cluster — a shortcut rendered as physical keys.
 *
 * Shortcut hints are usually flat grey text. These are caps with a bevel and
 * a travel on press, which reads as a key you could actually hit. Marked up
 * as `kbd` so assistive tech announces it as a shortcut rather than loose
 * letters.
 *
 * With `live`, caps light as the real keys go down and `onTrigger` fires when
 * the whole combination is held — useful on a docs page where the shortcut
 * genuinely works.
 */
export function KeycapCluster({
  keys,
  separator,
  size = "md",
  live = false,
  onTrigger,
  className = "",
}: KeycapClusterProps) {
  const reduce = Boolean(useReducedMotion())
  const [down, setDown] = React.useState<string[]>([])

  const wanted = React.useMemo(() => keys.map((k) => k.toLowerCase()), [keys])

  React.useEffect(() => {
    if (!live) return
    const onKey = (e: KeyboardEvent) => {
      const held = heldNames(e)
      setDown(held)
      if (wanted.every((w) => held.includes(w))) {
        e.preventDefault()
        onTrigger?.()
      }
    }
    const clear = () => setDown([])
    window.addEventListener("keydown", onKey)
    window.addEventListener("keyup", clear)
    window.addEventListener("blur", clear)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("keyup", clear)
      window.removeEventListener("blur", clear)
    }
  }, [live, wanted, onTrigger])

  return (
    <span className={`rg-kc ${className}`.trim()} data-size={size}>
      {keys.map((k, i) => {
        const isDown = live && down.includes(k.toLowerCase())
        return (
          <React.Fragment key={`${k}-${i}`}>
            <motion.kbd
              className="rg-kc__cap"
              data-down={isDown ? "on" : undefined}
              animate={reduce ? undefined : { y: isDown ? 2 : 0 }}
              transition={{ type: "spring", stiffness: 700, damping: 30 }}
            >
              {glyphFor(k)}
            </motion.kbd>
            {separator && i < keys.length - 1 && (
              <span className="rg-kc__sep" aria-hidden="true">
                {separator}
              </span>
            )}
          </React.Fragment>
        )
      })}
    </span>
  )
}

export default KeycapCluster
