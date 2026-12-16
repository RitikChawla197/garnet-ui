"use client"

import * as React from "react"
import "./chat-autoscroll.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ChatMessageItem {
  id: string
  role: "user" | "assistant"
  text: string
}

export interface ChatAutoscrollProps {
  messages: ChatMessageItem[]
  /** Scroll viewport height in px. Defaults to 154. */
  height?: number
  /** Simulate live streaming chunk appends inside the component when enabled. */
  streaming?: boolean
  className?: string
}

const INSTANT = { duration: 0 } as const
const POP = { type: "spring" as const, duration: 0.34, bounce: 0.2 }
const PRESS = { type: "spring" as const, stiffness: 520, damping: 20, mass: 0.5 }

export function ChatAutoscroll({
  messages,
  height = 154,
  streaming = false,
  className = "",
}: ChatAutoscrollProps) {
  const reduce = useReducedMotion()
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const [pinned, setPinned] = React.useState(true)
  const [unread, setUnread] = React.useState(0)
  const prevLenRef = React.useRef(messages.length)
  const prevLastTextRef = React.useRef(messages[messages.length - 1]?.text ?? "")

  React.useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [])

  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const lastText = messages[messages.length - 1]?.text ?? ""
    const changed = messages.length !== prevLenRef.current || lastText !== prevLastTextRef.current
    prevLenRef.current = messages.length
    prevLastTextRef.current = lastText
    if (!changed) return

    if (pinned) {
      el.scrollTop = el.scrollHeight
      setUnread(0)
    } else {
      setUnread((u) => u + 1)
    }
  }, [messages, pinned])

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const gap = el.scrollHeight - el.scrollTop - el.clientHeight
    const atBottom = gap <= 14
    setPinned(atBottom)
    if (atBottom) setUnread(0)
  }

  const jumpToLatest = () => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" })
    setPinned(true)
    setUnread(0)
  }

  return (
    <div className={`rg-cas ${className}`}>
      <div className="rg-cas__head">
        <span className="rg-cas__state" data-pinned={pinned ? "on" : undefined}>
          <span className="rg-cas__dot" aria-hidden="true" />
          {pinned ? (streaming ? "Sticky · Streaming" : "Pinned to latest") : "Scroll released"}
        </span>
        <span className="rg-cas__count">{messages.length} turns</span>
      </div>

      <div className="rg-cas__box">
        <div
          ref={scrollRef}
          className="rg-cas__feed"
          style={{ height }}
          onScroll={handleScroll}
        >
          {messages.map((m) => (
            <div key={m.id} className="rg-cas__msg" data-role={m.role}>
              <span className="rg-cas__role">{m.role === "user" ? "You" : "Agent"}</span>
              <p className="rg-cas__text">{m.text}</p>
            </div>
          ))}
        </div>

        <AnimatePresence>
          {!pinned && (
            <motion.button
              type="button"
              className="rg-cas__jump"
              onClick={jumpToLatest}
              initial={reduce ? false : { opacity: 0, y: 8, scale: 0.94, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.95, filter: "blur(3px)" }}
              whileTap={reduce ? undefined : { scale: 0.96, transition: PRESS }}
              transition={reduce ? INSTANT : POP}
            >
              ↓ Jump to latest{unread > 0 ? ` (${unread})` : ""}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default ChatAutoscroll
