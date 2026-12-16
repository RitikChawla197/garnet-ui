"use client"

import * as React from "react"
import "./dropdown-menu.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface DropdownMenuItem {
  id: string
  label: string
  shortcut?: string
  type?: "action" | "checkbox" | "submenu"
  checked?: boolean
  danger?: boolean
  children?: DropdownMenuItem[]
  onSelect?: () => void
}

export interface DropdownMenuProps {
  triggerLabel?: string
  items: DropdownMenuItem[]
  defaultOpen?: boolean
  onToggleItem?: (id: string, checked: boolean) => void
  onSelectItem?: (item: DropdownMenuItem) => void
  className?: string
}

const INSTANT = { duration: 0 } as const
const POP = { type: "spring" as const, duration: 0.24, bounce: 0.16 }
const TRACK = { type: "spring" as const, duration: 0.16, bounce: 0 }

export function DropdownMenu({
  triggerLabel = "Actions",
  items,
  defaultOpen = false,
  onToggleItem,
  onSelectItem,
  className = "",
}: DropdownMenuProps) {
  const reduce = useReducedMotion()
  const scopeId = React.useId()
  const [open, setOpen] = React.useState(defaultOpen)
  const [activeIdx, setActiveIdx] = React.useState(0)
  const [openSubId, setOpenSubId] = React.useState<string | null>(null)
  const [checkedMap, setCheckedMap] = React.useState<Record<string, boolean>>(() => {
    const out: Record<string, boolean> = {}
    for (const item of items) {
      if (item.type === "checkbox") out[item.id] = Boolean(item.checked)
    }
    return out
  })
  const [lastAction, setLastAction] = React.useState<string | null>(null)

  const handleItem = (item: DropdownMenuItem) => {
    if (item.type === "checkbox") {
      const next = !checkedMap[item.id]
      setCheckedMap((prev) => ({ ...prev, [item.id]: next }))
      setLastAction(`${item.label}: ${next ? "On" : "Off"}`)
      onToggleItem?.(item.id, next)
      return
    }
    if (item.type === "submenu") {
      setOpenSubId((cur) => (cur === item.id ? null : item.id))
      return
    }
    item.onSelect?.()
    onSelectItem?.(item)
    setLastAction(item.label)
    setOpenSubId(null)
    setOpen(false)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        setOpen(true)
        setActiveIdx(0)
      }
      return
    }
    if (e.key === "Escape") {
      e.preventDefault()
      if (openSubId) setOpenSubId(null)
      else setOpen(false)
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIdx((i) => (i + 1) % items.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIdx((i) => (i - 1 + items.length) % items.length)
    } else if (e.key === "ArrowRight") {
      const item = items[activeIdx]
      if (item?.type === "submenu") setOpenSubId(item.id)
    } else if (e.key === "ArrowLeft") {
      setOpenSubId(null)
    } else if (e.key === "Enter") {
      e.preventDefault()
      const item = items[activeIdx]
      if (item) handleItem(item)
    }
  }

  return (
    <div className={`rg-ddm ${className}`} onKeyDown={onKeyDown}>
      <div className="rg-ddm__head">
        <button
          type="button"
          className="rg-ddm__trigger"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => {
            setOpen((v) => !v)
            setOpenSubId(null)
          }}
        >
          <span>{triggerLabel}</span>
          <motion.svg
            viewBox="0 0 16 16"
            width="11"
            height="11"
            fill="none"
            aria-hidden="true"
            animate={{ rotate: open ? 180 : 0 }}
            transition={reduce ? INSTANT : TRACK}
          >
            <path d="M4 6 L8 10 L12 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        </button>
        {lastAction && <span className="rg-ddm__feedback">{lastAction}</span>}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="menu"
            role="menu"
            className="rg-ddm__menus"
            initial={reduce ? false : { opacity: 0, y: 4, scale: 0.97, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -3, scale: 0.98, filter: "blur(3px)" }}
            transition={reduce ? INSTANT : POP}
          >
            <div className="rg-ddm__panel">
              {items.map((item, idx) => {
                const active = activeIdx === idx
                const isChecked = Boolean(checkedMap[item.id])
                const subOpen = openSubId === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role={item.type === "checkbox" ? "menuitemcheckbox" : "menuitem"}
                    aria-checked={item.type === "checkbox" ? isChecked : undefined}
                    aria-expanded={item.type === "submenu" ? subOpen : undefined}
                    className="rg-ddm__item"
                    data-active={active ? "on" : undefined}
                    data-danger={item.danger ? "on" : undefined}
                    onMouseEnter={() => {
                      setActiveIdx(idx)
                      if (item.type === "submenu") setOpenSubId(item.id)
                      else setOpenSubId(null)
                    }}
                    onClick={() => handleItem(item)}
                  >
                    {active && (
                      <motion.span
                        layoutId={`rg-ddm-hi-${scopeId}`}
                        className="rg-ddm__hi"
                        transition={reduce ? INSTANT : TRACK}
                        aria-hidden="true"
                      />
                    )}
                    <span className="rg-ddm__lead">
                      {item.type === "checkbox" && (
                        <span className="rg-ddm__check" data-on={isChecked ? "on" : undefined} aria-hidden="true">
                          {isChecked ? "✓" : ""}
                        </span>
                      )}
                      <span className="rg-ddm__label">{item.label}</span>
                    </span>
                    {item.shortcut && <kbd className="rg-ddm__kbd">{item.shortcut}</kbd>}
                    {item.type === "submenu" && <span className="rg-ddm__arrow" aria-hidden="true">›</span>}
                  </button>
                )
              })}
            </div>

            <AnimatePresence>
              {openSubId && (
                (() => {
                  const parent = items.find((i) => i.id === openSubId)
                  if (!parent?.children) return null
                  return (
                    <motion.div
                      key={parent.id}
                      role="menu"
                      className="rg-ddm__sub"
                      initial={reduce ? false : { opacity: 0, x: -4, filter: "blur(3px)" }}
                      animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, x: -4, filter: "blur(3px)" }}
                      transition={reduce ? INSTANT : POP}
                    >
                      {parent.children.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          role="menuitem"
                          className="rg-ddm__item"
                          onClick={() => handleItem(sub)}
                        >
                          <span className="rg-ddm__label">{sub.label}</span>
                          {sub.shortcut && <kbd className="rg-ddm__kbd">{sub.shortcut}</kbd>}
                        </button>
                      ))}
                    </motion.div>
                  )
                })()
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
