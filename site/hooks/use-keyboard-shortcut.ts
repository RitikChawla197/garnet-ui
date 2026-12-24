"use client"

import * as React from "react"

export interface ShortcutOptions {
  /** Fire even while the user is typing. Default false. */
  enableInFormFields?: boolean
  /** Call preventDefault when it matches. Default true. */
  preventDefault?: boolean
  enabled?: boolean
  target?: Document | HTMLElement | null
}

const MODIFIERS = ["mod", "ctrl", "control", "meta", "cmd", "shift", "alt", "option"]

/** The parts of a KeyboardEvent the matcher looks at. */
export interface KeyLike {
  key: string
  code?: string
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  altKey: boolean
}

export const isApplePlatform = (): boolean =>
  typeof navigator !== "undefined" &&
  /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)

/**
 * Pure, so it can be tested without a DOM. Exported for that reason.
 *
 * `combo` is written the way people say it: "mod+k", "shift+?", "Escape".
 * "mod" means Command on Apple platforms and Control everywhere else.
 */
export function matchesShortcut(combo: string, e: KeyLike, isApple: boolean): boolean {
  const parts = combo.toLowerCase().split("+").map((p) => p.trim()).filter(Boolean)
  const base = parts.find((p) => !MODIFIERS.includes(p))
  if (!base) return false

  const wantMod = parts.includes("mod")
  const wantCtrl = parts.includes("ctrl") || parts.includes("control")
  const wantMeta = parts.includes("meta") || parts.includes("cmd")
  const wantShift = parts.includes("shift")
  const wantAlt = parts.includes("alt") || parts.includes("option")

  const pressed = e.key.toLowerCase()
  /* Compare against code as well, so "mod+z" still matches on a layout
     where that physical key reports a different character. */
  const codeKey = (e.code ?? "").replace(/^(Key|Digit)/, "").toLowerCase()
  if (pressed !== base && codeKey !== base) return false

  /* "mod" resolves to one real modifier and requires the other to be up,
     so mod+k never also fires for ctrl+cmd+k. */
  const ctrlOk = wantMod ? (isApple ? !e.ctrlKey : e.ctrlKey) : wantCtrl === e.ctrlKey
  const metaOk = wantMod ? (isApple ? e.metaKey : !e.metaKey) : wantMeta === e.metaKey

  /* A key that already needs shift to type - "?" is shift+/ on most
     layouts - must not also require shift to be named in the combo. */
  const baseNeedsShift = base.length === 1 && !/[a-z0-9]/.test(base)
  const shiftOk = baseNeedsShift || wantShift === e.shiftKey

  return ctrlOk && metaOk && shiftOk && wantAlt === e.altKey
}

const isEditable = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false
  if (el.isContentEditable) return true
  const tag = el.tagName
  if (tag === "TEXTAREA" || tag === "SELECT") return true
  if (tag === "INPUT") {
    const type = (el as HTMLInputElement).type
    /* A checkbox or a radio is an input, but you cannot type into one, so
       a shortcut should still fire there. */
    return !["checkbox", "radio", "button", "submit", "reset", "file", "range"].includes(type)
  }
  return false
}

/**
 * Binds a keyboard shortcut.
 *
 * Refuses to fire while the user is typing, which is the bug that makes a
 * bare "/" bound to focus-search impossible to type anywhere on the page.
 */
export function useKeyboardShortcut(
  shortcut: string | string[],
  handler: (event: KeyboardEvent) => void,
  options: ShortcutOptions = {},
) {
  const {
    enableInFormFields = false,
    preventDefault = true,
    enabled = true,
    target = typeof document !== "undefined" ? document : null,
  } = options

  const handlerRef = React.useRef(handler)
  handlerRef.current = handler

  const key = Array.isArray(shortcut) ? shortcut.join("|") : shortcut

  React.useEffect(() => {
    if (!enabled || !target) return
    const combos = key.split("|")
    const isApple = isApplePlatform()

    const onKeyDown = (event: Event) => {
      const e = event as KeyboardEvent
      /* A keystroke completing an IME composition must never trigger a
         shortcut - it is part of a word, not a command. */
      if (e.isComposing) return
      if (!enableInFormFields && isEditable(e.target)) return

      for (const combo of combos) {
        if (matchesShortcut(combo, e, isApple)) {
          if (preventDefault) e.preventDefault()
          handlerRef.current(e)
          return
        }
      }
    }

    target.addEventListener("keydown", onKeyDown)
    return () => target.removeEventListener("keydown", onKeyDown)
  }, [key, enabled, enableInFormFields, preventDefault, target])
}
