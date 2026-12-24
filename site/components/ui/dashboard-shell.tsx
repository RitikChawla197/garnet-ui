"use client"

import * as React from "react"
import "./dashboard-shell.css"

export interface ShellNavItem {
  label: string
  href: string
  /** Marks the page you are on. Exactly one item should carry it. */
  current?: boolean
  badge?: string | number
}

export interface ShellNavGroup {
  label: string
  items: ShellNavItem[]
}

export interface DashboardShellProps {
  product?: string
  groups?: ShellNavGroup[]
  title?: string
  /**
   * The element for the content region. Defaults to "section", which is
   * safe to drop into a page that already has a main landmark - two of
   * those in one document is invalid and makes "skip to main" ambiguous.
   * Pass "main" when this shell IS the page.
   */
  contentAs?: "main" | "section"
  children?: React.ReactNode
  className?: string
}

const GROUPS: ShellNavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "#dashboard", current: true },
      { label: "Reports", href: "#reports" },
      { label: "Activity", href: "#activity", badge: 12 },
    ],
  },
  {
    label: "Workspace",
    items: [
      { label: "Projects", href: "#projects" },
      { label: "Members", href: "#members", badge: 4 },
      { label: "Integrations", href: "#integrations" },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Billing", href: "#billing" },
      { label: "Settings", href: "#settings" },
    ],
  },
]

const STORAGE_KEY = "rg-dsh-collapsed"
const CONTENT_ID = "rg-dsh-content"

function NavList({
  groups,
  collapsed,
  onNavigate,
}: {
  groups: ShellNavGroup[]
  collapsed: boolean
  onNavigate?: () => void
}) {
  return (
    <>
      {groups.map((group) => (
        <div className="rg-dsh__group" key={group.label}>
          {/* Hidden visually when collapsed, never removed: the list still
              needs its name for anyone navigating by landmark or heading. */}
          <p className={collapsed ? "rg-sr" : "rg-dsh__groupLabel"} id={`rg-dsh-g-${group.label}`}>
            {group.label}
          </p>
          <ul className="rg-dsh__list" aria-labelledby={`rg-dsh-g-${group.label}`}>
            {group.items.map((item) => (
              <li key={item.href}>
                <a
                  className="rg-dsh__item"
                  href={item.href}
                  onClick={onNavigate}
                  /* aria-current, not just a class. A highlight colour is
                     not something a screen reader can report. */
                  aria-current={item.current ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="rg-dsh__dot" aria-hidden="true" />
                  <span className={collapsed ? "rg-sr" : "rg-dsh__itemLabel"}>{item.label}</span>
                  {item.badge != null ? (
                    <span className="rg-dsh__badge">
                      {item.badge}
                      <span className="rg-sr"> unread</span>
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  )
}

export function DashboardShell({
  product = "Meridian",
  groups = GROUPS,
  title = "Dashboard",
  contentAs: ContentTag = "section",
  children,
  className = "",
}: DashboardShellProps) {
  const [collapsed, setCollapsed] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const mainRef = React.useRef<HTMLElement>(null)

  /* Read after mount rather than during render: the server has no
     localStorage, and reading it in useState would make the first client
     render disagree with the HTML it is hydrating. */
  React.useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "1")
    } catch {}
  }, [])

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c
      try {
        localStorage.setItem(STORAGE_KEY, next ? "1" : "0")
      } catch {}
      return next
    })
  }

  /* showModal gives the focus trap, Escape, the top layer and an inert
     background. A div with position:fixed gives none of those, which is
     why most drawers let you tab into the page behind them. */
  React.useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (drawerOpen && !d.open) d.showModal()
    if (!drawerOpen && d.open) d.close()
  }, [drawerOpen])

  return (
    <div className={`rg-dsh ${className}`.trim()} data-collapsed={collapsed || undefined}>
      {/* First focusable thing on the page. Without it, reaching the
          content means tabbing through every nav item on every page. */}
      <a className="rg-dsh__skip" href={`#${CONTENT_ID}`}>
        Skip to content
      </a>

      <aside className="rg-dsh__side">
        <div className="rg-dsh__brand">
          <span className="rg-dsh__mark" aria-hidden="true" />
          <span className={collapsed ? "rg-sr" : "rg-dsh__brandName"}>{product}</span>
        </div>

        <nav className="rg-dsh__nav" id="rg-dsh-nav" aria-label="Primary">
          <NavList groups={groups} collapsed={collapsed} />
        </nav>

        <button
          type="button"
          className="rg-dsh__collapse"
          onClick={toggleCollapsed}
          aria-expanded={!collapsed}
          aria-controls="rg-dsh-nav"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="rg-dsh__chev">
            <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className={collapsed ? "rg-sr" : undefined}>
            {collapsed ? "Expand sidebar" : "Collapse sidebar"}
          </span>
        </button>
      </aside>

      <div className="rg-dsh__body">
        <header className="rg-dsh__top">
          <button
            type="button"
            className="rg-dsh__burger"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
          <h2 className="rg-dsh__title">{title}</h2>
          <div className="rg-dsh__topRight">
            <span className="rg-dsh__avatar" aria-hidden="true">RM</span>
          </div>
        </header>

        {/* tabIndex -1 is what makes the skip link work. Without it the
            browser scrolls to the target and leaves focus in the nav, so
            the next Tab goes back to the second nav item. */}
        <ContentTag className="rg-dsh__main" id={CONTENT_ID} ref={mainRef as never} tabIndex={-1} aria-label={title}>
          {children ?? (
            <div className="rg-dsh__placeholder">
              <div className="rg-dsh__cards">
                {["Revenue", "Active users", "Churn"].map((k, i) => (
                  <div className="rg-dsh__card" key={k}>
                    <p className="rg-dsh__cardLabel">{k}</p>
                    <p className="rg-dsh__cardValue">{["$48.2k", "1,284", "2.1%"][i]}</p>
                  </div>
                ))}
              </div>
              <div className="rg-dsh__panel" />
            </div>
          )}
        </ContentTag>
      </div>

      <dialog
        className="rg-dsh__drawer"
        ref={dialogRef}
        onClose={() => setDrawerOpen(false)}
        /* Clicking the backdrop closes it. The dialog element fills the
           whole top layer, so the hit test is against the dialog itself. */
        onClick={(e) => {
          if (e.target === dialogRef.current) setDrawerOpen(false)
        }}
        aria-label="Navigation"
      >
        <div className="rg-dsh__drawerInner">
          <div className="rg-dsh__brand">
            <span className="rg-dsh__mark" aria-hidden="true" />
            <span className="rg-dsh__brandName">{product}</span>
          </div>
          <nav aria-label="Primary">
            <NavList groups={groups} collapsed={false} onNavigate={() => setDrawerOpen(false)} />
          </nav>
          <button type="button" className="rg-dsh__drawerClose" onClick={() => setDrawerOpen(false)}>
            Close
          </button>
        </div>
      </dialog>
    </div>
  )
}
