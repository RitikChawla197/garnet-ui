"use client"

import * as React from "react"
import "./multi-modal-ai-prompt-composer.css"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

export interface PromptSubmission {
  prompt: string
  model: string
  attachments: string[]
}

export interface MultiModalAiPromptComposerProps {
  models?: string[]
  initialAttachments?: string[]
  placeholder?: string
  onSend?: (payload: PromptSubmission) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK_SPRING = { type: "spring", duration: 0.18, bounce: 0 } as const
const SWAP_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 } as const
const PRESS_SPRING = { type: "spring", stiffness: 520, damping: 24, mass: 0.5 } as const

const SAMPLE_FILES = ["schema.ts", "trace.json", "policy.md", "diff.patch"]

/**
 * Multi-Modal AI Prompt Composer — Tactile obsidian prompt input with sliding
 * model selector, attachment chips, token estimate, and Send/Stop morph.
 */
export function MultiModalAiPromptComposer({
  models = ["Flash 4", "Hydrogen", "Audit"],
  initialAttachments = ["schema.ts"],
  placeholder = "Ask or attach context files...",
  onSend,
  className = "",
}: MultiModalAiPromptComposerProps) {
  const reduced = Boolean(useReducedMotion())
  const instanceId = React.useId()
  const [model, setModel] = React.useState(models[0] ?? "Hydrogen")
  const [prompt, setPrompt] = React.useState("")
  const [attachments, setAttachments] = React.useState<string[]>(initialAttachments)
  const [streaming, setStreaming] = React.useState(false)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const estimatedTokens = React.useMemo(() => {
    const words = prompt.trim() ? prompt.trim().split(/\s+/).length : 0
    return words * 2 + attachments.length * 140
  }, [prompt, attachments])

  const addSampleAttachment = () => {
    const next = SAMPLE_FILES.find((f) => !attachments.includes(f))
    if (next) setAttachments((prev) => [...prev, next])
  }

  const removeAttachment = (name: string) => {
    setAttachments((prev) => prev.filter((item) => item !== name))
  }

  const handleAction = () => {
    if (streaming) {
      window.clearTimeout(timerRef.current)
      setStreaming(false)
      return
    }
    const text = prompt.trim() || "Summarize schema changes"
    onSend?.({ prompt: text, model, attachments })
    setPrompt("")
    setStreaming(true)
    timerRef.current = window.setTimeout(() => setStreaming(false), 1800)
  }

  return (
    <LayoutGroup id={`rg-mpc-${instanceId}`}>
      <div className={`rg-mpc ${className}`.trim()} data-streaming={streaming ? "on" : undefined}>
        <div className="rg-mpc__top">
          <div className="rg-mpc__models" role="tablist" aria-label="Select model">
            {models.map((m) => {
              const active = model === m
              return (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className="rg-mpc__model"
                  data-active={active ? "on" : undefined}
                  onClick={() => setModel(m)}
                >
                  {active ? (
                    <motion.span
                      layoutId={`${instanceId}-model-pill`}
                      transition={reduced ? INSTANT : TRACK_SPRING}
                      className="rg-mpc__model-bg"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="rg-mpc__model-lbl">{m}</span>
                </button>
              )
            })}
          </div>

          <span className="rg-mpc__tokens" title="Estimated context tokens">
            ~{estimatedTokens} tok
          </span>
        </div>

        <textarea
          rows={2}
          className="rg-mpc__input"
          placeholder={placeholder}
          aria-label="Prompt input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault()
              handleAction()
            }
          }}
        />

        <div className="rg-mpc__foot">
          <div className="rg-mpc__chips">
            <AnimatePresence mode="popLayout" initial={false}>
              {attachments.map((file) => (
                <motion.span
                  key={file}
                  layout={!reduced}
                  className="rg-mpc__chip"
                  initial={reduced ? false : { opacity: 0, scale: 0.9, filter: "blur(3px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, filter: "blur(3px)" }}
                  transition={reduced ? INSTANT : SWAP_SPRING}
                >
                  <span className="rg-mpc__chip-name">{file}</span>
                  <button
                    type="button"
                    className="rg-mpc__chip-rm"
                    aria-label={`Remove ${file}`}
                    onClick={() => removeAttachment(file)}
                  >
                    ×
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>

            {attachments.length < SAMPLE_FILES.length ? (
              <button
                type="button"
                className="rg-mpc__attach"
                onClick={addSampleAttachment}
              >
                + Attach
              </button>
            ) : null}
          </div>

          <motion.button
            type="button"
            className="rg-mpc__send"
            data-streaming={streaming ? "on" : undefined}
            aria-label={streaming ? "Stop generation" : "Send prompt"}
            whileTap={reduced ? undefined : { scale: 0.95 }}
            transition={PRESS_SPRING}
            onClick={handleAction}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={streaming ? "stop" : "send"}
                className="rg-mpc__send-in"
                initial={reduced ? false : { y: 4, opacity: 0, filter: "blur(3px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={reduced ? { opacity: 0 } : { y: -4, opacity: 0, filter: "blur(3px)" }}
                transition={reduced ? INSTANT : SWAP_SPRING}
              >
                {streaming ? (
                  <>
                    <span className="rg-mpc__stop-sq" aria-hidden="true" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 14 14" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 11.5V2.8M3.2 6.5 7 2.8l3.8 3.7" />
                    </svg>
                    <span>Send</span>
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </LayoutGroup>
  )
}

export default MultiModalAiPromptComposer
