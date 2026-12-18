"use client"

import * as React from "react"
import "./mcp-tool-inspector.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type JsonSchemaType = "string" | "number" | "integer" | "boolean" | "array" | "object"

export interface JsonSchemaProp {
  type?: JsonSchemaType
  description?: string
  enum?: string[]
  default?: unknown
  /** For array properties, the type of each item. */
  items?: { type?: JsonSchemaType }
}

export interface McpToolSchema {
  type?: "object"
  properties?: Record<string, JsonSchemaProp>
  required?: string[]
}

export interface McpTool {
  name: string
  description?: string
  inputSchema: McpToolSchema
}

/* --------------------------------------------------------------- schema form */

export interface McpSchemaFormProps {
  schema: McpToolSchema
  value: Record<string, unknown>
  onChange: (next: Record<string, unknown>) => void
  className?: string
}

export function McpSchemaForm({ schema, value, onChange, className = "" }: McpSchemaFormProps) {
  const props = schema.properties ?? {}
  const required = schema.required ?? []
  const keys = Object.keys(props)

  if (!keys.length) {
    return <p className={`rg-mcp__empty ${className}`.trim()}>This tool takes no arguments.</p>
  }

  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v })

  return (
    <div className={`rg-mcp__form ${className}`.trim()}>
      {keys.map((k) => {
        const p = props[k]
        const req = required.includes(k)
        const id = `rg-mcp-${k}`
        const v = value[k]

        return (
          <div key={k} className="rg-mcp__field">
            <label className="rg-mcp__field-head" htmlFor={id}>
              <span className="rg-mcp__key">{k}</span>
              <span className="rg-mcp__type">{p.type ?? "string"}</span>
              {req && <span className="rg-mcp__req">required</span>}
            </label>

            {p.type === "boolean" ? (
              <button
                id={id}
                type="button"
                className="rg-mcp__switch"
                role="switch"
                aria-checked={Boolean(v)}
                onClick={() => set(k, !v)}
              >
                <span className="rg-mcp__switch-knob" />
                <span className="rg-mcp__switch-text">{v ? "true" : "false"}</span>
              </button>
            ) : p.enum?.length ? (
              <div className="rg-mcp__enum">
                {p.enum.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className="rg-mcp__opt"
                    data-on={v === opt ? "true" : "false"}
                    onClick={() => set(k, v === opt ? undefined : opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : p.type === "number" || p.type === "integer" ? (
              <input
                id={id}
                className="rg-mcp__input"
                type="number"
                inputMode="numeric"
                value={v === undefined || v === null ? "" : String(v)}
                placeholder={p.default != null ? String(p.default) : "0"}
                onChange={(e) => set(k, e.target.value === "" ? undefined : Number(e.target.value))}
              />
            ) : p.type === "array" ? (
              <input
                id={id}
                className="rg-mcp__input"
                value={Array.isArray(v) ? (v as unknown[]).join(", ") : ""}
                placeholder="comma, separated"
                onChange={(e) =>
                  set(
                    k,
                    e.target.value
                      ? e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                      : undefined,
                  )
                }
              />
            ) : (
              <input
                id={id}
                className="rg-mcp__input"
                value={v === undefined || v === null ? "" : String(v)}
                placeholder={p.default != null ? String(p.default) : p.description ? "" : "value"}
                onChange={(e) => set(k, e.target.value || undefined)}
              />
            )}

            {p.description && <p className="rg-mcp__desc">{p.description}</p>}
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ inspector */

export interface McpInspectorProps {
  tools: McpTool[]
  /** Called on Invoke. Return (or resolve) the result to show it in the trace. */
  onInvoke?: (name: string, args: Record<string, unknown>) => unknown | Promise<unknown>
  serverName?: string
  className?: string
}

function pruned(args: Record<string, unknown>) {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(args)) {
    if (v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)) out[k] = v
  }
  return out
}

export function McpInspector({ tools, onInvoke, serverName = "mcp-server", className = "" }: McpInspectorProps) {
  const reduce = Boolean(useReducedMotion())
  const [selected, setSelected] = React.useState(tools[0]?.name ?? "")
  const [args, setArgs] = React.useState<Record<string, Record<string, unknown>>>({})
  const [id, setId] = React.useState(1)
  const [state, setState] = React.useState<"idle" | "pending" | "done" | "error">("idle")
  const [result, setResult] = React.useState<string>("")
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const tool = tools.find((t) => t.name === selected) ?? tools[0]
  const current = args[selected] ?? {}
  const missing = (tool?.inputSchema.required ?? []).filter((k) => {
    const v = current[k]
    return v === undefined || v === "" 
  })

  const rpc = React.useMemo(
    () =>
      JSON.stringify(
        {
          jsonrpc: "2.0",
          id,
          method: "tools/call",
          params: { name: selected, arguments: pruned(current) },
        },
        null,
        2,
      ),
    [id, selected, current],
  )

  const copy = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(rpc)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }, [rpc])

  const invoke = React.useCallback(async () => {
    if (!tool) return
    setState("pending")
    setResult("")
    try {
      const res = await onInvoke?.(tool.name, pruned(current))
      setResult(
        JSON.stringify(
          { jsonrpc: "2.0", id, result: res ?? { content: [{ type: "text", text: "ok" }] } },
          null,
          2,
        ),
      )
      setState("done")
    } catch (err) {
      setResult(
        JSON.stringify(
          { jsonrpc: "2.0", id, error: { code: -32603, message: String(err) } },
          null,
          2,
        ),
      )
      setState("error")
    }
    setId((n) => n + 1)
  }, [tool, onInvoke, current, id])

  if (!tool) return null

  return (
    <div className={`rg-mcp ${className}`.trim()}>
      <div className="rg-mcp__bar">
        <span className="rg-mcp__dot" aria-hidden />
        <span className="rg-mcp__server">{serverName}</span>
        <span className="rg-mcp__count">{tools.length} tools</span>
      </div>

      <div className="rg-mcp__body">
        <nav className="rg-mcp__list" aria-label="Tools">
          {tools.map((t) => (
            <button
              key={t.name}
              type="button"
              className="rg-mcp__tool"
              data-on={t.name === selected ? "true" : "false"}
              onClick={() => {
                setSelected(t.name)
                setState("idle")
                setResult("")
              }}
            >
              <span className="rg-mcp__tool-name">{t.name}</span>
              <span className="rg-mcp__tool-args">
                {Object.keys(t.inputSchema.properties ?? {}).length}
              </span>
            </button>
          ))}
        </nav>

        <div className="rg-mcp__panel">
          {tool.description && <p className="rg-mcp__about">{tool.description}</p>}

          <McpSchemaForm
            schema={tool.inputSchema}
            value={current}
            onChange={(next) => setArgs((a) => ({ ...a, [selected]: next }))}
          />

          <div className="rg-mcp__rpc">
            <div className="rg-mcp__rpc-bar">
              <span className="rg-mcp__rpc-title">tools/call</span>
              <button type="button" className="rg-mcp__copy" data-copied={copied ? "true" : "false"} onClick={copy}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="rg-mcp__pre">
              <code>{rpc}</code>
            </pre>
          </div>

          <div className="rg-mcp__actions">
            <button
              type="button"
              className="rg-mcp__invoke"
              onClick={invoke}
              disabled={state === "pending" || missing.length > 0}
            >
              {state === "pending" ? "Calling…" : "Invoke"}
            </button>
            {missing.length > 0 && (
              <span className="rg-mcp__missing">
                {missing.join(", ")} {missing.length > 1 ? "are" : "is"} required
              </span>
            )}
          </div>

          <AnimatePresence initial={false}>
            {state !== "idle" && state !== "pending" && (
              <motion.div
                className="rg-mcp__trace"
                data-state={state}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(4px)" }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 380, damping: 32 }}
              >
                <span className="rg-mcp__trace-tag">{state === "error" ? "error" : "result"}</span>
                <pre className="rg-mcp__pre">
                  <code>{result}</code>
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default McpInspector
