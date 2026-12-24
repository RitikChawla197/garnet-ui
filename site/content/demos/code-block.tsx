"use client"

import { CodeBlock } from "@/components/ui/code-block"

const SAMPLE = `export function useMediaQuery(query: string, defaultValue = false) {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    [query],
  )

  // the server snapshot is the whole point: without it the first
  // render is a guess, and React logs a hydration mismatch
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => defaultValue,
  )
}`

export default function Demo() {
  return (
    <div style={{ width: "100%", maxWidth: 520 }}>
      <CodeBlock code={SAMPLE} language="tsx" filename="use-media-query.ts" highlightLines={[13, 14, 15, 16, 17]} />
    </div>
  )
}
