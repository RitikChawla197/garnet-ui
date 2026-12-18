"use client"

import * as React from "react"
import { Dock } from "@/components/ui/dock"

export function DockDemo() {
  const [active, setActive] = React.useState("home")
  const items = [
    {
      id: "home",
      label: "Home",
      active: active === "home",
      onClick: () => setActive("home"),
      icon: (
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2.5 8 9 2.8 15.5 8v6.8a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V8Z" />
        </svg>
      ),
    },
    {
      id: "search",
      label: "Search",
      active: active === "search",
      onClick: () => setActive("search"),
      icon: (
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="8" cy="8" r="4.8" />
          <path d="m11.8 11.8 3.2 3.2" />
        </svg>
      ),
    },
    {
      id: "code",
      label: "Components",
      active: active === "code",
      onClick: () => setActive("code"),
      icon: (
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.2 5.2 2.5 9l3.7 3.8M11.8 5.2 15.5 9l-3.7 3.8" />
        </svg>
      ),
    },
    {
      id: "spark",
      label: "Motion",
      active: active === "spark",
      onClick: () => setActive("spark"),
      icon: (
        <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 2.4 10.6 7 15.2 8.6 10.6 10.2 9 14.8 7.4 10.2 2.8 8.6 7.4 7Z" />
        </svg>
      ),
    },
  ]

  return (
    <div className="demo-center" style={{ paddingTop: 18 }}>
      <Dock items={items} baseSize={40} maxSize={56} />
    </div>
  )
}

export default DockDemo
