"use client"

import * as React from "react"
import { PillNavbar } from "@/components/ui/pill-navbar"

const LINKS = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
]

export function PillNavbarDemo() {
  const [active, setActive] = React.useState("#features")

  return (
    <div className="demo-center" style={{ width: "100%" }}>
      {/* fixed={false} so the demo sits inside the card instead of the page */}
      <div style={{ width: "100%" }} onClick={(e) => {
        const a = (e.target as HTMLElement).closest("a[href^='#']")
        if (a) {
          e.preventDefault()
          setActive(a.getAttribute("href") as string)
        }
      }}>
        <PillNavbar
          fixed={false}
          maxWidth={420}
          brand={<span>Garnet</span>}
          links={LINKS}
          activeHref={active}
          actions={
            <a
              href="#signup"
              style={{
                padding: "7px 13px",
                borderRadius: 999,
                background: "var(--accent)",
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Sign up
            </a>
          }
        />
      </div>
    </div>
  )
}

export default PillNavbarDemo
