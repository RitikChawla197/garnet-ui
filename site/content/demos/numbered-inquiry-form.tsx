"use client"

import * as React from "react"
import { NumberedInquiryForm, type InquiryField } from "@/components/ui/numbered-inquiry-form"

const FIELDS: InquiryField[] = [
  { id: "name", label: "What's your name?", required: true, placeholder: "Ada Lovelace" },
  { id: "email", label: "What's your email?", type: "email", required: true, placeholder: "ada@example.com" },
  {
    id: "services",
    label: "What services are you looking for?",
    type: "choice",
    required: true,
    options: ["Product Design", "Web Development", "SEO", "Conversion Rate Optimization", "Brand"],
  },
  { id: "message", label: "Your message", type: "textarea", required: true, placeholder: "A line or two about the project" },
]

export default function Demo() {
  const [sent, setSent] = React.useState<string | null>(null)
  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 560 }}>
      <NumberedInquiryForm
        fields={FIELDS}
        title="Get your project estimate for free"
        note="We usually respond within a few days."
        submitLabel="Submit & Book A Call"
        onSubmit={(v) => setSent(JSON.stringify(v))}
      />
      {sent && (
        <pre style={{ margin: 0, fontSize: 11, opacity: 0.6, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
          {sent}
        </pre>
      )}
    </div>
  )
}
