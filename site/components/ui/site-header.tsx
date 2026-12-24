"use client"

import * as React from "react"
import "./site-header.css"

export interface HeaderLink {
  label: string
  href: string
  current?: boolean
  description?: string
}

export interface HeaderMenu {
  label: string
  items: HeaderLink[]
}

export interface SiteHeaderProps {
  product?: string
  /** A dropdown, rendered first in the nav. */
  menu?: HeaderMenu
  links?: HeaderLink[]
  ctaLabel?: string
  ctaHref?: string
  className?: string
}

const MENU: HeaderMenu = {
  label: "Product",
  items: [
    { label: "Components", href: "#components", description: "Every piece, installed one file at a time" },
    { label: "Blocks", href: "#blocks", description: "Whole sections, ready to paste" },
    { label: "Charts", href: "#charts", description: "Plain SVG, no charting dependency" },
  ],
}

const LINKS: HeaderLink[] = [
  { label: "Docs", href: "#docs" },
  { label: "Pricing", href: "#pricing", current: true },
  { label: "Changelog", href: "#changelog" },
]

export function SiteHeader({
  product = "Meridian",
  menu = MENU,
  links = LINKS,
  ctaLabel = "Start free",
  ctaHref = "#start",
  className = "",
}: SiteHeaderProps) {
  const [openMenu, setOpenMenu] = React.useState(false)
  const [drawer, setDrawer] = React.useState(false)
  const menuBtn = React.useRef<HTMLButtonElement>(null)
  const menuWrap = React.useRef<HTMLDivElement>(null)
  const burger = React.useRef<HTMLButtonElement>(null)
  const dialog = React.useRef<HTMLDialogElement>(null)
  const itemRefs = React.useRef<Array<HTMLAnchorElement | null>>([])

  /* Close on outside click and on Escape. Escape also returns focus to
     the trigger - without that you are dropped at the top of the
     document and have to tab back to where you were. */
  React.useEffect(() => {
    if (!openMenu) return
    const onDown = (e: MouseEvent) => {
      if (menuWrap.current && !menuWrap.current.contains(e.target as Node)) setOpenMenu(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(false)
        menuBtn.current?.focus()
      }
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [openMenu])

  React.useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (drawer && !d.open) d.showModal()
    if (!drawer && d.open) d.close()
  }, [drawer])

  /* Arrow keys move between items once the menu is open, which is what
     a menu button is supposed to do and what a bare div never does. */
  const onMenuKey = (e: React.KeyboardEvent) => {
    const last = menu.items.length - 1
    const i = itemRefs.current.findIndex((el) => el === document.activeElement)
    if (e.key === "ArrowDown") {
      e.preventDefault()
      itemRefs.current[i < 0 || i === last ? 0 : i + 1]?.focus()
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      itemRefs.current[i <= 0 ? last : i - 1]?.focus()
    } else if (e.key === "Home") {
      e.preventDefault()
      itemRefs.current[0]?.focus()
    } else if (e.key === "End") {
      e.preventDefault()
      itemRefs.current[last]?.focus()
    }
  }

  const closeDrawer = () => {
    setDrawer(false)
    /* Focus goes back to the button that opened it. A dialog that closes
       without returning focus leaves a keyboard user at the document
       root, which reads as the page having reloaded. */
    burger.current?.focus()
  }

  return (
    <header className={`rg-hd ${className}`.trim()}>
      <a className="rg-hd__skip" href="#rg-hd-main">
        Skip to content
      </a>

      <div className="rg-hd__bar">
        {/* The mark is decorative; the link needs a name of its own or a
            screen reader announces it as "link, image". */}
        <a className="rg-hd__brand" href="#home" aria-label={`${product} home`}>
          <span className="rg-hd__mark" aria-hidden="true" />
          <span className="rg-hd__brandName">{product}</span>
        </a>

        <nav className="rg-hd__nav" aria-label="Primary">
          <div className="rg-hd__menuWrap" ref={menuWrap}>
            <button
              type="button"
              className="rg-hd__menuBtn"
              ref={menuBtn}
              aria-expanded={openMenu}
              aria-controls="rg-hd-menu"
              onClick={() => setOpenMenu((o) => !o)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && !openMenu) {
                  e.preventDefault()
                  setOpenMenu(true)
                  window.requestAnimationFrame(() => itemRefs.current[0]?.focus())
                }
              }}
            >
              {menu.label}
              <svg className="rg-hd__chev" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 6.5 8 10.5l4-4" fill="none" stroke="currentColor" strokeWidth="1.5"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* Opened by click and by keyboard, not hover. A hover-only
                menu is unreachable by keyboard and unusable on touch,
                where the first tap is the hover. */}
            {/* Always rendered, hidden when closed. Conditionally
                rendering it would leave aria-controls above pointing at
                an id that does not exist, and `hidden` already takes it
                out of the accessibility tree and the tab order. */}
            <div className="rg-hd__menu" id="rg-hd-menu" hidden={!openMenu} onKeyDown={onMenuKey}>
              {menu.items.map((item, i) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rg-hd__menuItem"
                  ref={(el) => {
                    itemRefs.current[i] = el
                  }}
                  onClick={() => setOpenMenu(false)}
                >
                  <span className="rg-hd__menuLabel">{item.label}</span>
                  {item.description ? (
                    <span className="rg-hd__menuDesc">{item.description}</span>
                  ) : null}
                </a>
              ))}
            </div>
          </div>

          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rg-hd__link"
              aria-current={l.current ? "page" : undefined}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="rg-hd__right">
          <a className="rg-hd__cta" href={ctaHref}>
            {ctaLabel}
          </a>
          <button
            type="button"
            className="rg-hd__burger"
            ref={burger}
            aria-label="Open menu"
            aria-expanded={drawer}
            onClick={() => setDrawer(true)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        className="rg-hd__drawer"
        ref={dialog}
        onClose={closeDrawer}
        onClick={(e) => {
          if (e.target === dialog.current) closeDrawer()
        }}
        aria-label="Menu"
      >
        <div className="rg-hd__drawerInner">
          <nav aria-label="Primary">
            <p className="rg-hd__drawerGroup">{menu.label}</p>
            {menu.items.map((item) => (
              <a key={item.href} href={item.href} className="rg-hd__drawerLink" onClick={closeDrawer}>
                {item.label}
              </a>
            ))}
            <p className="rg-hd__drawerGroup">More</p>
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rg-hd__drawerLink"
                aria-current={l.current ? "page" : undefined}
                onClick={closeDrawer}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <button type="button" className="rg-hd__drawerClose" onClick={closeDrawer}>
            Close
          </button>
        </div>
      </dialog>

      <div id="rg-hd-main" tabIndex={-1} className="rg-hd__anchor" />
    </header>
  )
}
