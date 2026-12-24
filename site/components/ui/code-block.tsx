"use client"

import * as React from "react"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import "./code-block.css"

export interface CodeBlockProps {
  code: string
  /** Shown on the header and set as the code element's class. */
  language?: string
  filename?: string
  showLineNumbers?: boolean
  /** 1-based lines to mark. */
  highlightLines?: number[]
  /** Scrolls past this, in pixels. */
  maxHeight?: number
  className?: string
}

export function CodeBlock({
  code,
  language = "tsx",
  filename,
  showLineNumbers = true,
  highlightLines = [],
  maxHeight = 360,
  className,
}: CodeBlockProps) {
  const { copy, copied } = useCopyToClipboard()
  const preRef = React.useRef<HTMLPreElement>(null)
  const [scrolls, setScrolls] = React.useState(false)

  const lines = React.useMemo(() => code.replace(/\n$/, "").split("\n"), [code])
  const marked = React.useMemo(() => new Set(highlightLines), [highlightLines])

  /* A region that scrolls has to be reachable by keyboard, so it only gets
     tabIndex when it actually overflows - an unnecessary tab stop is its
     own problem. */
  React.useEffect(() => {
    const el = preRef.current
    if (!el) return
    const check = () => setScrolls(el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [code, maxHeight])

  return (
    <figure className={["rg-cdb", className].filter(Boolean).join(" ")} data-numbered={showLineNumbers || undefined}>
      <div className="rg-cdb__bar">
        <span className="rg-cdb__name">{filename ?? language}</span>
        <button
          type="button"
          className="rg-cdb__copy"
          onClick={() => copy(code)}
          /* The label changes, so it is read on press rather than the
             user having to go looking for a toast somewhere else. */
          aria-label={copied ? "Copied to clipboard" : `Copy ${filename ?? "code"} to clipboard`}
        >
          {copied ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 12.5l5.2 5.2L20 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <rect x="9" y="9" width="11" height="11" rx="2.4" />
              <path d="M5 15V6a2 2 0 0 1 2-2h9" strokeLinecap="round" />
            </svg>
          )}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      <pre
        ref={preRef}
        className="rg-cdb__pre"
        style={{ maxHeight }}
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? `${filename ?? language} code, scrollable` : undefined}
      >
        <code className={`language-${language}`}>
          {lines.map((line, i) => (
            <span key={i} className="rg-cdb__line" data-marked={marked.has(i + 1) || undefined}>
              {/*
                The number is drawn by CSS from a counter, not written into
                the markup. A number inside a span is part of the text, so
                selecting the block and copying it carries "1 2 3 4" into
                the clipboard along with the code - which is the single
                most irritating bug a code block can have.
              */}
              {line === "" ? "\n" : line + "\n"}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
