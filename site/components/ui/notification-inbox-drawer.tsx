"use client"

import * as React from "react"
import "./notification-inbox-drawer.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type InboxKind = "mention" | "comment" | "system" | "alert"

export interface InboxNotification {
  id: string
  title: string
  body?: string
  /** Pre-formatted, so the component never has to guess a locale. */
  atLabel: string
  /** Day heading this groups under, e.g. "Today". */
  group?: string
  kind?: InboxKind
  read?: boolean
  actor?: string
}

export type InboxFilter = "all" | "unread" | "mentions"

const KIND_GLYPH: Record<InboxKind, string> = {
  mention: "@",
  comment: "\u201C",
  system: "\u2699",
  alert: "!",
}

export interface NotificationInboxDrawerProps {
  notifications: InboxNotification[]
  /** Marks one as read. Omit and the component tracks read state itself. */
  onRead?: (id: string) => void
  onReadAll?: () => void
  onOpenItem?: (item: InboxNotification) => void
  /** Which edge the drawer comes from. Defaults to right. */
  side?: "right" | "left"
  label?: string
  className?: string
}

export function NotificationInboxDrawer({
  notifications,
  onRead,
  onReadAll,
  onOpenItem,
  side = "right",
  label = "Notifications",
  className = "",
}: NotificationInboxDrawerProps) {
  const reduced = Boolean(useReducedMotion())
  const [open, setOpen] = React.useState(false)
  const [filter, setFilter] = React.useState<InboxFilter>("all")
  const [localRead, setLocalRead] = React.useState<Set<string>>(new Set())
  const panelRef = React.useRef<HTMLDivElement | null>(null)

  const isRead = React.useCallback(
    (n: InboxNotification) => (onRead ? Boolean(n.read) : Boolean(n.read) || localRead.has(n.id)),
    [onRead, localRead],
  )

  const unread = notifications.filter((n) => !isRead(n)).length

  const markRead = (n: InboxNotification) => {
    if (onRead) onRead(n.id)
    else setLocalRead((s) => new Set(s).add(n.id))
  }

  const markAll = () => {
    if (onReadAll) onReadAll()
    else setLocalRead(new Set(notifications.map((n) => n.id)))
  }

  const shown = notifications.filter((n) => {
    if (filter === "unread") return !isRead(n)
    if (filter === "mentions") return n.kind === "mention"
    return true
  })

  const groups = React.useMemo(() => {
    const map = new Map<string, InboxNotification[]>()
    for (const n of shown) {
      const key = n.group ?? "Earlier"
      const list = map.get(key) ?? []
      list.push(n)
      map.set(key, list)
    }
    return [...map.entries()]
  }, [shown])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    const onDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onDown)
    }
  }, [open])

  const offset = side === "right" ? 24 : -24

  return (
    <div className={`rg-nid ${className}`.trim()} data-side={side}>
      <button
        type="button"
        className="rg-nid__trigger"
        aria-label={`${label}${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="rg-nid__bell" aria-hidden>
          <span className="rg-nid__bell-body" />
          <span className="rg-nid__bell-clapper" />
        </span>
        <AnimatePresence initial={false}>
          {unread > 0 && (
            <motion.span
              className="rg-nid__badge"
              key={unread}
              initial={reduced ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { scale: 1, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
              transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 560, damping: 26 }}
            >
              {unread > 9 ? "9+" : unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            ref={panelRef}
            className="rg-nid__panel"
            role="dialog"
            aria-label={label}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: offset, filter: "blur(5px)" }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: offset, filter: "blur(5px)" }}
            transition={reduced ? { duration: 0.12 } : { type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
          >
            <header className="rg-nid__head">
              <span className="rg-nid__title">{label}</span>
              <button
                type="button"
                className="rg-nid__all"
                onClick={markAll}
                disabled={unread === 0}
              >
                Mark all read
              </button>
            </header>

            <div className="rg-nid__tabs" role="tablist" aria-label="Filter notifications">
              {(
                [
                  ["all", "All"],
                  ["unread", `Unread${unread ? ` (${unread})` : ""}`],
                  ["mentions", "Mentions"],
                ] as const
              ).map(([id, text]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  className="rg-nid__tab"
                  data-on={filter === id ? "true" : "false"}
                  onClick={() => setFilter(id)}
                >
                  {text}
                </button>
              ))}
            </div>

            <div className="rg-nid__list">
              {groups.length === 0 && (
                <p className="rg-nid__empty">
                  {filter === "unread" ? "Nothing unread." : "Nothing here yet."}
                </p>
              )}

              {groups.map(([group, items]) => (
                <section key={group} className="rg-nid__group">
                  <h4 className="rg-nid__group-head">{group}</h4>
                  {items.map((n) => (
                    <motion.button
                      key={n.id}
                      type="button"
                      layout={!reduced}
                      className="rg-nid__item"
                      data-read={isRead(n) ? "true" : "false"}
                      data-kind={n.kind ?? "system"}
                      onClick={() => {
                        markRead(n)
                        onOpenItem?.(n)
                      }}
                    >
                      <span className="rg-nid__glyph" aria-hidden>
                        {KIND_GLYPH[n.kind ?? "system"]}
                      </span>
                      <span className="rg-nid__body">
                        <span className="rg-nid__item-title">{n.title}</span>
                        {n.body && <span className="rg-nid__item-body">{n.body}</span>}
                        <span className="rg-nid__meta">
                          {n.actor && <span className="rg-nid__actor">{n.actor}</span>}
                          <span className="rg-nid__at">{n.atLabel}</span>
                        </span>
                      </span>
                      {!isRead(n) && <span className="rg-nid__dot" aria-label="unread" />}
                    </motion.button>
                  ))}
                </section>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NotificationInboxDrawer
