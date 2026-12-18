"use client"

import * as React from "react"
import { FooterBlocks } from "@/components/ui/footer-blocks"

export function FooterBlocksDemo() {
  return (
    <div className="demo-center">
      <FooterBlocks
        brandName="Garnet Cloud"
        tagline="Tactile React & AI interface primitives shipped directly as source."
        statusText="Operational"
        compact
        columns={[
          {
            heading: "Product",
            links: [
              { label: "Components", href: "#components" },
              { label: "AI Kit", href: "#ai-kit" },
              { label: "Changelog", href: "#changelog" },
              { label: "Roadmap", href: "#roadmap" },
            ],
          },
          {
            heading: "Resources",
            links: [
              { label: "CLI Docs", href: "#cli" },
              { label: "Motion Guide", href: "#motion" },
              { label: "Registry", href: "#registry" },
              { label: "Examples", href: "#examples" },
            ],
          },
          {
            heading: "Company",
            links: [
              { label: "About", href: "#about" },
              { label: "Security", href: "#security" },
              { label: "License", href: "#license" },
              { label: "Contact", href: "#contact" },
            ],
          },
        ]}
        socials={[
          { platform: "github", label: "GitHub", href: "#github" },
          { platform: "x", label: "X", href: "#x" },
          { platform: "discord", label: "Discord", href: "#discord" },
        ]}
        legalLinks={[
          { label: "Privacy", href: "#privacy" },
          { label: "Terms", href: "#terms" },
        ]}
        copyright="© 2026 Garnet UI"
      />
    </div>
  )
}

export default FooterBlocksDemo
