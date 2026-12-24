"use client"

import * as React from "react"

export interface CopyOptions {
  /** How long `copied` stays true. Default 2000ms. */
  timeout?: number
}

/**
 * Copy to the clipboard, with a `copied` flag for the button label.
 *
 * navigator.clipboard is undefined on any page not served over HTTPS, which
 * includes most staging boxes and every LAN address a phone tests against,
 * so the usual one-liner silently does nothing exactly where people test it.
 * This falls back to a hidden textarea and execCommand - deprecated, still
 * the only thing that works in an insecure context.
 */
export function useCopyToClipboard(options: CopyOptions = {}) {
  const { timeout = 2000 } = options
  const [copied, setCopied] = React.useState(false)
  const [error, setError] = React.useState<Error | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const alive = React.useRef(true)

  React.useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const copy = React.useCallback(
    async (text: string): Promise<boolean> => {
      let ok = false
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text)
          ok = true
        } else {
          const ta = document.createElement("textarea")
          ta.value = text
          /* Off-screen rather than display:none - a hidden element cannot
             be selected, and iOS needs it focusable and non-readonly. */
          ta.setAttribute("readonly", "")
          ta.style.position = "fixed"
          ta.style.top = "-9999px"
          ta.style.opacity = "0"
          document.body.appendChild(ta)
          const selection = document.getSelection()
          const previous = selection && selection.rangeCount > 0
            ? selection.getRangeAt(0)
            : null
          ta.select()
          ta.setSelectionRange(0, ta.value.length)
          ok = document.execCommand("copy")
          document.body.removeChild(ta)
          /* Put the user's own selection back. Copying should not clear
             the text they had highlighted. */
          if (previous && selection) {
            selection.removeAllRanges()
            selection.addRange(previous)
          }
        }
        if (!ok) throw new Error("Copy was refused by the browser")
        if (!alive.current) return true
        setError(null)
        setCopied(true)
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => {
          if (alive.current) setCopied(false)
        }, timeout)
        return true
      } catch (e) {
        if (alive.current) {
          setError(e instanceof Error ? e : new Error(String(e)))
          setCopied(false)
        }
        return false
      }
    },
    [timeout],
  )

  return { copy, copied, error }
}
