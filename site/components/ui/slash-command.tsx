"use client"

import * as React from "react"
import "./slash-command.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface SlashCommandOption {
  command: string
  label: string
  description: string
  template?: string
}

export interface SlashCommandProps {
  commands: SlashCommandOption[]
  initialValue?: string
  placeholder?: string
  onSubmit?: (text: string, command?: SlashCommandOption) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const TRACK = { type: "spring" as const, duration: 0.18, bounce: 0 }
const SWAP = { type: "spring" as const, duration: 0.3, bounce: 0.1 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

export function SlashCommand({
  commands,
  initialValue = "/",
  placeholder = "Type / for agent commands or ask anything…",
  onSubmit,
  className = "",
}: SlashCommandProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const [text, setText] = React.useState(initialValue)
  const [activeIdx, setActiveIdx] = React.useState(0)
  const [sentNote, setSentNote] = React.useState<string | null>(null)
  const timerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const slashMatch = text.match(/(?:^|\s)\/([a-zA-Z0-9_-]*)$/)
  const menuOpen = slashMatch !== null
  const slashQuery = (slashMatch?.[1] ?? "").toLowerCase()

  const filtered = React.useMemo(() => {
    if (!menuOpen) return []
    if (!slashQuery) return commands
    return commands.filter(
      (c) =>
        c.command.toLowerCase().includes(slashQuery) ||
        c.label.toLowerCase().includes(slashQuery),
    )
  }, [commands, menuOpen, slashQuery])

  React.useEffect(() => {
    setActiveIdx(0)
  }, [slashQuery, filtered.length])

  const pickCommand = (opt: SlashCommandOption) => {
    const replacement = opt.template ?? `/${opt.command} `
    const updated = text.replace(/(?:^|\s)\/([a-zA-Z0-9_-]*)$/, (full) =>
      full.startsWith(" ") ? ` ${replacement}` : replacement,
    )
    setText(updated)
    inputRef.current?.focus()
  }

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault()
    const clean = text.trim()
    if (!clean) return
    const cmd = commands.find((c) => clean.startsWith(`/${c.command}`))
    onSubmit?.(clean, cmd)
    setSentNote(cmd ? `Executed /${cmd.command}` : "Message sent")
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setSentNote(null), 1500)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!menuOpen || filtered.length === 0) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIdx((i) => (i + 1) % filtered.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length)
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault()
      pickCommand(filtered[activeIdx])
    } else if (e.key === "Escape") {
      setText((t) => t.replace(/\/[a-zA-Z0-9_-]*$/, ""))
    }
  }

  return (
    <div className={`rg-scmd ${className}`}>
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            key="menu"
            className="rg-scmd__menu"
            role="listbox"
            aria-label="Slash commands"
            initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : SWAP}
          >
            {filtered.length === 0 ? (
              <div className="rg-scmd__empty">No command matches /{slashQuery}</div>
            ) : (
              filtered.map((opt, idx) => {
                const active = activeIdx === idx
                return (
                  <button
                    key={opt.command}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className="rg-scmd__opt"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => pickCommand(opt)}
                  >
                    {active && (
                      <motion.span
                        layoutId={`rg-scmd-hi-${scopeId}`}
                        className="rg-scmd__opt-bg"
                        transition={reduce ? INSTANT : TRACK}
                        aria-hidden="true"
                      />
                    )}
                    <span className="rg-scmd__opt-cmd">/{opt.command}</span>
                    <span className="rg-scmd__opt-desc">{opt.description}</span>
                  </button>
                )
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <form className="rg-scmd__bar" onSubmit={submit}>
        <input
          ref={inputRef}
          type="text"
          className="rg-scmd__input"
          value={text}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <AnimatePresence mode="popLayout" initial={false}>
          {sentNote ? (
            <motion.span
              key="sent"
              className="rg-scmd__note"
              initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={reduce ? INSTANT : SWAP}
            >
              {sentNote}
            </motion.span>
          ) : (
            <motion.button
              key="send"
              type="submit"
              className="rg-scmd__send"
              whileTap={reduce ? undefined : { scale: 0.95 }}
              transition={PRESS}
            >
              Send
            </motion.button>
          )}
        </AnimatePresence>
      </form>
    </div>
  )
}

export default SlashCommand
