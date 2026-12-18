"use client"

import * as React from "react"
import "./prompt-template-builder.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

const VAR = /\{\{\s*([\w.-]+)\s*\}\}/g

export interface VariableChipProps {
  name: string
  /** Renders the filled state when a value is present. */
  value?: string
  /** Dims every chip but this one. */
  active?: boolean
  onClick?: () => void
  className?: string
}

export function VariableChip({ name, value, active, onClick, className = "" }: VariableChipProps) {
  const filled = Boolean(value && value.length)
  const Tag = onClick ? "button" : "span"
  return (
    <Tag
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={`rg-ptb__chip ${className}`.trim()}
      data-filled={filled ? "true" : "false"}
      data-active={active ? "true" : "false"}
    >
      <span className="rg-ptb__chip-name">{name}</span>
      {filled && <span className="rg-ptb__chip-val">{value}</span>}
    </Tag>
  )
}

/** Names in the order they first appear, deduplicated. */
export function extractVariables(template: string): string[] {
  const seen: string[] = []
  for (const m of template.matchAll(VAR)) {
    if (!seen.includes(m[1])) seen.push(m[1])
  }
  return seen
}

export function fillTemplate(template: string, values: Record<string, string>): string {
  return template.replace(VAR, (whole, name: string) => values[name] || whole)
}

/** Rough tokeniser — four characters to a token, which is close enough to budget with. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}

export interface PromptBuilderProps {
  /** The prompt, with {{variable}} placeholders. */
  template: string
  /** Supply to control the template. Omit and the component keeps its own. */
  onTemplateChange?: (next: string) => void
  values?: Record<string, string>
  onValuesChange?: (next: Record<string, string>) => void
  /** Budget the estimate is measured against. Omit to hide the meter. */
  maxTokens?: number
  label?: string
  className?: string
}

export function PromptBuilder({
  template,
  onTemplateChange,
  values,
  onValuesChange,
  maxTokens,
  label = "Prompt template",
  className = "",
}: PromptBuilderProps) {
  const reduce = Boolean(useReducedMotion())
  const [innerT, setInnerT] = React.useState(template)
  const [innerV, setInnerV] = React.useState<Record<string, string>>(values ?? {})
  const [focused, setFocused] = React.useState<string | null>(null)
  const [tab, setTab] = React.useState<"edit" | "preview">("edit")

  const taRef = React.useRef<HTMLTextAreaElement | null>(null)
  const backRef = React.useRef<HTMLDivElement | null>(null)

  const tpl = onTemplateChange ? template : innerT
  const vals = onValuesChange ? values ?? {} : innerV

  const setTpl = (next: string) => (onTemplateChange ? onTemplateChange(next) : setInnerT(next))
  const setVals = (next: Record<string, string>) => (onValuesChange ? onValuesChange(next) : setInnerV(next))

  const names = React.useMemo(() => extractVariables(tpl), [tpl])
  const filled = React.useMemo(() => fillTemplate(tpl, vals), [tpl, vals])
  const tokens = estimateTokens(filled)
  const ratio = maxTokens ? tokens / maxTokens : 0
  const level = ratio >= 1 ? "danger" : ratio >= 0.8 ? "warn" : "ok"
  const missing = names.filter((n) => !vals[n])

  // keep the highlight layer aligned with the textarea
  const syncScroll = React.useCallback(() => {
    const ta = taRef.current
    const back = backRef.current
    if (!ta || !back) return
    back.scrollTop = ta.scrollTop
    back.scrollLeft = ta.scrollLeft
  }, [])

  const highlighted = React.useMemo(() => {
    const out: React.ReactNode[] = []
    let last = 0
    let k = 0
    for (const m of tpl.matchAll(VAR)) {
      const at = m.index ?? 0
      if (at > last) out.push(tpl.slice(last, at))
      const name = m[1]
      out.push(
        <mark
          key={k++}
          className="rg-ptb__mark"
          data-filled={vals[name] ? "true" : "false"}
          data-active={focused === name ? "true" : "false"}
        >
          {m[0]}
        </mark>,
      )
      last = at + m[0].length
    }
    out.push(tpl.slice(last))
    // a trailing newline needs a character after it or the layer loses a line
    out.push("\n")
    return out
  }, [tpl, vals, focused])

  return (
    <div className={`rg-ptb ${className}`.trim()} data-level={level}>
      <div className="rg-ptb__head">
        <span className="rg-ptb__label">{label}</span>
        <div className="rg-ptb__tabs" role="tablist">
          {(["edit", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className="rg-ptb__tab"
              data-on={tab === t ? "true" : "false"}
              onClick={() => setTab(t)}
            >
              {t === "edit" ? "Edit" : "Preview"}
            </button>
          ))}
        </div>
      </div>

      <div className="rg-ptb__stage">
        {tab === "edit" ? (
          <div className="rg-ptb__editor">
            <div className="rg-ptb__backdrop" ref={backRef} aria-hidden>
              {highlighted}
            </div>
            <textarea
              ref={taRef}
              className="rg-ptb__input"
              value={tpl}
              spellCheck={false}
              onChange={(e) => setTpl(e.target.value)}
              onScroll={syncScroll}
              aria-label={label}
            />
          </div>
        ) : (
          <motion.div
            className="rg-ptb__preview"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(4px)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 400, damping: 32 }}
          >
            {filled}
          </motion.div>
        )}
      </div>

      {names.length > 0 && (
        <div className="rg-ptb__vars">
          {names.map((n) => (
            <label
              key={n}
              className="rg-ptb__var"
              data-active={focused === n ? "true" : "false"}
            >
              <VariableChip name={n} value={vals[n]} active={focused === n} />
              <input
                className="rg-ptb__var-input"
                value={vals[n] ?? ""}
                placeholder="value"
                onFocus={() => setFocused(n)}
                onBlur={() => setFocused(null)}
                onChange={(e) => setVals({ ...vals, [n]: e.target.value })}
                aria-label={`Value for ${n}`}
              />
            </label>
          ))}
        </div>
      )}

      <div className="rg-ptb__foot">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={missing.length ? "missing" : "ready"}
            className="rg-ptb__status"
            data-ready={missing.length ? "false" : "true"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 3 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.16 }}
          >
            {missing.length
              ? `${missing.length} variable${missing.length > 1 ? "s" : ""} unfilled`
              : names.length
                ? "All variables filled"
                : "No variables"}
          </motion.span>
        </AnimatePresence>

        <span className="rg-ptb__budget">
          <span className="rg-ptb__tokens">~{tokens} tok</span>
          {maxTokens != null && (
            <>
              <span className="rg-ptb__track" aria-hidden>
                <motion.span
                  className="rg-ptb__fill"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.min(1, ratio) }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 24 }}
                />
              </span>
              <span className="rg-ptb__max">{maxTokens}</span>
            </>
          )}
        </span>
      </div>
    </div>
  )
}

export default PromptBuilder
