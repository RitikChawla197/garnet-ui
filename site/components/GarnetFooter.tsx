/* Static: reading the clock during prerender makes the route dynamic. */
const YEAR = 2026

import Link from "next/link"
import { GarnetLogo } from "@/components/GarnetLogo"
import { ENTRIES, GITHUB } from "@/content/catalogue"
import { TEMPLATES } from "@/content/templates"

export function GarnetFooter() {
  return (
    <footer className="gx-foot">
      <div className="gx-wrap">
        <div className="gx-foot__grid">
          <div>
            <Link href="/" className="gx-nav__brand" style={{ display: "inline-flex" }}>
              <GarnetLogo size={24} />
              <span className="gx-nav__word">Garnet&nbsp;UI</span>
            </Link>
            <p className="gx-foot__about">
              An open registry of {ENTRIES.length} React components and {TEMPLATES.length}{" "}
              full-page templates. No package to install, no provider to mount, no
              primitives library to adopt — the CLI copies the file into your project
              and it is yours from then on.
            </p>
          </div>

          <div className="gx-foot__col">
            <h4 className="gx-label">Catalogue</h4>
            <Link href="/components">All components</Link>
            <Link href="/templates">All templates</Link>
            <Link href="/components">Getting started</Link>
          </div>

          <div className="gx-foot__col">
            <h4 className="gx-label">Source</h4>
            <a href={`https://github.com/${GITHUB}`} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={`https://github.com/${GITHUB}/issues`} target="_blank" rel="noreferrer">
              Issues
            </a>
            <a
              href={`https://github.com/${GITHUB}/blob/main/LICENSE`}
              target="_blank"
              rel="noreferrer"
            >
              MIT License
            </a>
          </div>

          <div className="gx-foot__col">
            <h4 className="gx-label">Built with</h4>
            <a href="https://react.dev" target="_blank" rel="noreferrer">React</a>
            <a href="https://motion.dev" target="_blank" rel="noreferrer">Motion</a>
            <a href="https://ui.shadcn.com" target="_blank" rel="noreferrer">shadcn CLI</a>
          </div>
        </div>

        <div className="gx-foot__bar">
          <span>Garnet UI © {YEAR}</span>
          <span aria-hidden="true">·</span>
          <a href={`https://github.com/${GITHUB}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
            MIT
          </a>
        </div>
      </div>
    </footer>
  )
}
