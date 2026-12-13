"use client"

import Link from "next/link"
import { GarnetLogo } from "@/components/GarnetLogo"
import { InstallCommand } from "@/components/InstallCommand"
import { Stagger, Item } from "@/components/Motion"
import { ENTRIES, GITHUB } from "@/content/catalogue"

export function HeroShowcase() {
  return (
    <section className="hero">
      <GarnetLogo className="hero__mark-bg" variant="mono" size={860} aria-hidden />
      <Stagger className="hero__in" delay={0.05} gap={0.06}>
        <Item>
          <h1>
            The AI interface components <em>nobody ships</em>.
          </h1>
        </Item>

        <Item>
          <p className="hero__lede">
            The components that show what the model actually <em>did</em> — the tool it called, the
            reasoning behind it, the sources it used — get rebuilt by hand in every product.
          </p>
        </Item>

        <Item>
          <div className="hero__cta">
            <InstallCommand
              command={`npx shadcn@latest add ${GITHUB}/tool-call`}
              variant="hero"
            />
            <Link className="hero__start" href="/components">
              <span>Browse components</span>
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3.5 8h9M8.5 4l4 4-4 4" />
              </svg>
            </Link>
          </div>
        </Item>

        <Item>
          <p className="hero__submeta">
            {ENTRIES.length} components · React 19 + Motion · Zero primitives · MIT
          </p>
        </Item>
      </Stagger>
    </section>
  )
}
