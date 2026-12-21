import type { Metadata } from "next"
import { Geist } from "next/font/google"

import { SolarisAiWorkforceTemplate } from "@/components/templates/solaris-ai-workforce"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Solaris — AI Workforce Landing Page — Garnet UI",
  description:
    "A complete AI workforce marketing page assembled from fourteen Garnet components — canvas light rays behind a frosted pill navbar, headlines that unblur word by word, and every grid revealing on scroll. No bespoke markup underneath.",
}

export default function SolarisTemplatePage() {
  return (
    <div className={geist.variable}>
      <SolarisAiWorkforceTemplate />
    </div>
  )
}
