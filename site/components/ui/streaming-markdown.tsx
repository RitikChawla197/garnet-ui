"use client"

import * as React from "react"
import "./streaming-markdown.css"
import { motion, useReducedMotion } from "motion/react"

/* ------------------------------------------------------------------ parsing */

type Align = "left" | "center" | "right"

type Block =
  | { kind: "code"; lang: string; code: string; closed: boolean }
  | { kind: "heading"; level: number; text: string }
  | { kind: "hr" }
  | { kind: "quote"; text: string }
  | { kind: "list"; ordered: boolean; start: number; items: string[] }
  | { kind: "table"; header: string[]; align: Align[]; rows: string[][] }
  | { kind: "p"; text: string }

const FENCE = /^(?:```|~~~)\s*([\w+-]*)\s*$/
const HEADING = /^(#{1,6})\s+(.*)$/
const HR = /^(?:---+|\*\*\*+|___+)\s*$/
const QUOTE = /^>\s?(.*)$/
const UL = /^[-*+]\s+(.*)$/
const OL = /^(\d{1,9})[.)]\s+(.*)$/
const TABLE_DIV = /^\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/

function cells(line: string) {
  let s = line.trim()
  if (s.startsWith("|")) s = s.slice(1)
  if (s.endsWith("|")) s = s.slice(0, -1)
  return s.split("|").map((c) => c.trim())
}

/** Block-level Markdown. Tolerates an unterminated tail, which is the point. */
export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n?/g, "\n").split("\n")
  const out: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    const fence = line.match(FENCE)
    if (fence) {
      const lang = fence[1] || ""
      const body: string[] = []
      i++
      let closed = false
      while (i < lines.length) {
        if (FENCE.test(lines[i])) {
          closed = true
          i++
          break
        }
        body.push(lines[i])
        i++
      }
      out.push({ kind: "code", lang, code: body.join("\n"), closed })
      continue
    }

    const h = line.match(HEADING)
    if (h) {
      out.push({ kind: "heading", level: h[1].length, text: h[2] })
      i++
      continue
    }

    if (HR.test(line)) {
      out.push({ kind: "hr" })
      i++
      continue
    }

    if (QUOTE.test(line)) {
      const buf: string[] = []
      while (i < lines.length) {
        const m = lines[i].match(QUOTE)
        if (!m) break
        buf.push(m[1])
        i++
      }
      out.push({ kind: "quote", text: buf.join(" ").trim() })
      continue
    }

    // table: a header row followed by a delimiter row
    if (line.includes("|") && i + 1 < lines.length && TABLE_DIV.test(lines[i + 1])) {
      const header = cells(line)
      const align: Align[] = cells(lines[i + 1]).map((c) => {
        const l = c.startsWith(":")
        const r = c.endsWith(":")
        return l && r ? "center" : r ? "right" : "left"
      })
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(cells(lines[i]))
        i++
      }
      out.push({ kind: "table", header, align, rows })
      continue
    }

    if (UL.test(line) || OL.test(line)) {
      const ordered = OL.test(line)
      const start = ordered ? Number(line.match(OL)![1]) : 1
      const items: string[] = []
      while (i < lines.length) {
        const m = ordered ? lines[i].match(OL) : lines[i].match(UL)
        if (!m) break
        items.push(ordered ? m[2] : m[1])
        i++
      }
      out.push({ kind: "list", ordered, start, items })
      continue
    }

    const buf: string[] = []
    while (i < lines.length && lines[i].trim() && !FENCE.test(lines[i]) && !HEADING.test(lines[i]) && !HR.test(lines[i]) && !QUOTE.test(lines[i]) && !UL.test(lines[i]) && !OL.test(lines[i])) {
      buf.push(lines[i])
      i++
    }
    if (buf.length) out.push({ kind: "p", text: buf.join(" ") })
  }

  return out
}

/* ------------------------------------------------------------------- inline */

const INLINE =
  /(`[^`]+`)|(\*\*[\s\S]+?\*\*)|(__[\s\S]+?__)|(~~[\s\S]+?~~)|(\*[^*\n]+?\*)|(_[^_\n]+?_)|(\[[^\]]*\]\([^)\s]*\))/

const SAFE_HREF = /^(?:https?:\/\/|mailto:|\/|#)/i

function inline(src: string, depth = 0): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  let rest = src
  let k = 0

  while (rest) {
    const m = depth > 2 ? null : rest.match(INLINE)
    if (!m || m.index === undefined) {
      nodes.push(rest)
      break
    }
    if (m.index > 0) nodes.push(rest.slice(0, m.index))
    const tok = m[0]

    if (tok.startsWith("`")) {
      nodes.push(
        <code key={k++} className="rg-smd__icode">
          {tok.slice(1, -1)}
        </code>,
      )
    } else if (tok.startsWith("**") || tok.startsWith("__")) {
      nodes.push(<strong key={k++}>{inline(tok.slice(2, -2), depth + 1)}</strong>)
    } else if (tok.startsWith("~~")) {
      nodes.push(<del key={k++}>{inline(tok.slice(2, -2), depth + 1)}</del>)
    } else if (tok.startsWith("[")) {
      const split = tok.indexOf("](")
      const label = tok.slice(1, split)
      const href = tok.slice(split + 2, -1)
      if (SAFE_HREF.test(href)) {
        nodes.push(
          <a key={k++} className="rg-smd__link" href={href} target="_blank" rel="noreferrer noopener">
            {inline(label, depth + 1)}
          </a>,
        )
      } else {
        nodes.push(<span key={k++}>{label}</span>)
      }
    } else {
      nodes.push(<em key={k++}>{inline(tok.slice(1, -1), depth + 1)}</em>)
    }

    rest = rest.slice(m.index + tok.length)
  }

  return nodes
}

/* ---------------------------------------------------------------- CodeBlock */

export interface CodeBlockProps {
  code: string
  lang?: string
  /** Hide the copy affordance. */
  noCopy?: boolean
  className?: string
}

export function CodeBlock({ code, lang = "", noCopy = false, className = "" }: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const copy = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable — leave the button idle */
    }
  }, [code])

  return (
    <div className={`rg-smd__code ${className}`.trim()}>
      <div className="rg-smd__code-bar">
        <span className="rg-smd__lang">{lang || "text"}</span>
        {!noCopy && (
          <button type="button" className="rg-smd__copy" onClick={copy} data-copied={copied ? "true" : "false"}>
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
      <pre className="rg-smd__pre">
        <code>{code}</code>
      </pre>
    </div>
  )
}

/* ----------------------------------------------------------------- renderer */

const BlockView = React.memo(
  function BlockView({ block }: { block: Block; sig: string }) {
    switch (block.kind) {
      case "code":
        return <CodeBlock code={block.code} lang={block.lang} />
      case "heading": {
        const Tag = `h${block.level}` as "h1"
        return <Tag className={`rg-smd__h rg-smd__h${block.level}`}>{inline(block.text)}</Tag>
      }
      case "hr":
        return <hr className="rg-smd__hr" />
      case "quote":
        return <blockquote className="rg-smd__quote">{inline(block.text)}</blockquote>
      case "list":
        return block.ordered ? (
          <ol className="rg-smd__ol" start={block.start}>
            {block.items.map((it, i) => (
              <li key={i}>{inline(it)}</li>
            ))}
          </ol>
        ) : (
          <ul className="rg-smd__ul">
            {block.items.map((it, i) => (
              <li key={i}>{inline(it)}</li>
            ))}
          </ul>
        )
      case "table":
        return (
          <div className="rg-smd__table-wrap">
            <table className="rg-smd__table">
              <thead>
                <tr>
                  {block.header.map((h, i) => (
                    <th key={i} style={{ textAlign: block.align[i] ?? "left" }}>
                      {inline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r}>
                    {block.header.map((_, c) => (
                      <td key={c} style={{ textAlign: block.align[c] ?? "left" }}>
                        {inline(row[c] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      default:
        return <p className="rg-smd__p">{inline(block.text)}</p>
    }
  },
  (a, b) => a.sig === b.sig,
)

export interface StreamingMarkdownProps {
  /** The Markdown accumulated so far. Re-render it on every token. */
  content: string
  /** Shows the caret and keeps the tail block live. Default true. */
  streaming?: boolean
  className?: string
}

export function StreamingMarkdown({ content, streaming = true, className = "" }: StreamingMarkdownProps) {
  const reduce = Boolean(useReducedMotion())
  const blocks = React.useMemo(() => parseMarkdown(content), [content])

  return (
    <div className={`rg-smd ${className}`.trim()} data-streaming={streaming ? "true" : "false"}>
      {blocks.map((b, i) => {
        const last = i === blocks.length - 1
        return (
          <motion.div
            key={i}
            className="rg-smd__block"
            data-last={last ? "true" : "false"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(5px)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={reduce ? { duration: 0.12 } : { type: "spring", stiffness: 340, damping: 30, mass: 0.6 }}
          >
            <BlockView block={b} sig={`${b.kind}:${JSON.stringify(b)}`} />
          </motion.div>
        )
      })}
    </div>
  )
}

export default StreamingMarkdown
