"use client"

import * as React from "react"
import "./context-menu.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface MenuItem {
  id: string
  label?: string
  icon?: React.ReactNode
  shortcut?: string
  disabled?: boolean
  danger?: boolean
  separator?: boolean
  items?: MenuItem[]
  onSelect?: () => void
}

export interface ContextMenuProps {
  items: MenuItem[]
  children: React.ReactNode
  "aria-label"?: string
  className?: string
}

const PAD = 8

function fit(x: number, y: number, w: number, h: number) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  return {
    // Flip back across the pointer rather than clamping, so the menu never
    // covers the thing that was right-clicked.
    left: x + w + PAD > vw ? Math.max(PAD, x - w) : x,
    top: y + h + PAD > vh ? Math.max(PAD, y - h) : y,
  }
}

export function ContextMenu({ items, children, "aria-label": ariaLabel = "Context menu", className }: ContextMenuProps) {
  const reduce = useReducedMotion()
  const [at, setAt] = React.useState<{ x: number; y: number } | null>(null)
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null)
  const [active, setActive] = React.useState(0)
  const [openSub, setOpenSub] = React.useState<string | null>(null)

  const menuRef = React.useRef<HTMLDivElement>(null)
  const subTimer = React.useRef(0)

  const rows = React.useMemo(() => items.filter((i) => !i.separator), [items])

  const close = React.useCallback(() => {
    setAt(null)
    setPos(null)
    setOpenSub(null)
    window.clearTimeout(subTimer.current)
  }, [])

  React.useLayoutEffect(() => {
    if (!at) return
    const el = menuRef.current
    if (!el) return
    setPos(fit(at.x, at.y, el.offsetWidth, el.offsetHeight))
  }, [at])

  React.useEffect(() => {
    if (!at) return
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) close()
    }
    const onScroll = () => close()
    document.addEventListener("mousedown", onDown)
    window.addEventListener("scroll", onScroll, true)
    window.addEventListener("resize", onScroll)
    return () => {
      document.removeEventListener("mousedown", onDown)
      window.removeEventListener("scroll", onScroll, true)
      window.removeEventListener("resize", onScroll)
    }
  }, [at, close])

  React.useEffect(() => {
    if (at) menuRef.current?.focus()
  }, [at, pos])

  function choose(item: MenuItem) {
    if (item.disabled || item.items) return
    item.onSelect?.()
    close()
  }

  function step(dir: 1 | -1) {
    const n = rows.length
    let i = active
    for (let k = 0; k < n; k++) {
      i = (i + dir + n) % n
      if (!rows[i].disabled) break
    }
    setActive(i)
    setOpenSub(null)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const item = rows[active]
    if (e.key === "ArrowDown") { e.preventDefault(); step(1) }
    else if (e.key === "ArrowUp") { e.preventDefault(); step(-1) }
    else if (e.key === "ArrowRight" && item?.items) { e.preventDefault(); setOpenSub(item.id) }
    else if (e.key === "ArrowLeft" && openSub) { e.preventDefault(); setOpenSub(null) }
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      if (item?.items) setOpenSub(item.id)
      else if (item) choose(item)
    } else if (e.key === "Escape") { e.preventDefault(); close() }
    else if (e.key === "Home") { e.preventDefault(); setActive(rows.findIndex((r) => !r.disabled)) }
    else if (e.key === "End") { e.preventDefault(); setActive(rows.map((r) => !r.disabled).lastIndexOf(true)) }
    else if (/^[a-z0-9]$/i.test(e.key)) {
      // Typeahead from the current position, so repeating a letter cycles.
      const start = active + 1
      for (let k = 0; k < rows.length; k++) {
        const i = (start + k) % rows.length
        if (!rows[i].disabled && rows[i].label?.toLowerCase().startsWith(e.key.toLowerCase())) {
          setActive(i)
          break
        }
      }
    }
  }

  function renderItems(list: MenuItem[], depth: number) {
    return list.map((item, i) => {
      if (item.separator) return <div key={item.id} className="rg-cm__sep" role="separator" />
      const idx = rows.indexOf(item)
      const on = depth === 0 && idx === active
      const hasSub = Boolean(item.items?.length)
      return (
        <div key={item.id} className="rg-cm__wrap">
          <button
            type="button"
            role="menuitem"
            className="rg-cm__item"
            data-active={on ? "" : undefined}
            data-danger={item.danger ? "" : undefined}
            aria-haspopup={hasSub || undefined}
            aria-expanded={hasSub ? openSub === item.id : undefined}
            disabled={item.disabled}
            tabIndex={-1}
            onMouseEnter={() => {
              if (depth === 0 && idx !== -1) setActive(idx)
              window.clearTimeout(subTimer.current)
              if (hasSub) {
                // A short delay stops a submenu flashing open as the pointer
                // travels diagonally past the row on its way elsewhere.
                subTimer.current = window.setTimeout(() => setOpenSub(item.id), 110)
              } else {
                subTimer.current = window.setTimeout(() => setOpenSub(null), 110)
              }
            }}
            onClick={() => choose(item)}
          >
            {item.icon ? <span className="rg-cm__icon" aria-hidden="true">{item.icon}</span> : <span className="rg-cm__icon" />}
            <span className="rg-cm__label">{item.label}</span>
            {item.shortcut ? <kbd className="rg-cm__kbd">{item.shortcut}</kbd> : null}
            {hasSub ? (
              <svg className="rg-cm__chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" /></svg>
            ) : null}
          </button>

          {hasSub && openSub === item.id ? (
            <div className="rg-cm__sub" role="menu" aria-label={item.label}>
              {renderItems(item.items!, depth + 1)}
            </div>
          ) : null}
        </div>
      )
    })
  }

  return (
    <>
      <div
        className={["rg-cm__target", className].filter(Boolean).join(" ")}
        onContextMenu={(e) => {
          e.preventDefault()
          setActive(rows.findIndex((r) => !r.disabled))
          setOpenSub(null)
          setAt({ x: e.clientX, y: e.clientY })
        }}
      >
        {children}
      </div>

      <AnimatePresence>
        {at ? (
          <motion.div
            ref={menuRef}
            className="rg-cm"
            role="menu"
            aria-label={ariaLabel}
            tabIndex={-1}
            style={{
              top: pos?.top ?? -9999,
              left: pos?.left ?? -9999,
              visibility: pos ? "visible" : "hidden",
            }}
            initial={reduce ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={onKeyDown}
          >
            {renderItems(items, 0)}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}

export default ContextMenu
