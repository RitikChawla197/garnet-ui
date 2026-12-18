import { Geist } from "next/font/google"

import { SolarisAiWorkforceTemplate } from "@/components/templates/solaris-ai-workforce"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
})

export default function SolarisTemplatePage() {
  return (
    <div className={geist.variable}>
      <SolarisAiWorkforceTemplate />
    </div>
  )
}
