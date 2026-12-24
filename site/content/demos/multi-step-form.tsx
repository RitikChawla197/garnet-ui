"use client"

import { MultiStepForm } from "@/components/ui/multi-step-form"

export default function Demo() {
  return (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <MultiStepForm
        submitLabel="Create account"
        onSubmit={async () => {
          await new Promise((r) => setTimeout(r, 700))
        }}
        steps={[
          {
            id: "you",
            title: "About you",
            description: "Try pressing Enter in a field — it advances rather than submitting.",
            fields: [
              { name: "name", label: "Full name", required: true, autoComplete: "name", placeholder: "Ada Lovelace" },
              { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", placeholder: "ada@example.com" },
            ],
          },
          {
            id: "team",
            title: "Your team",
            fields: [
              { name: "org", label: "Organisation", required: true, placeholder: "Analytical Engines Ltd" },
              {
                name: "size",
                label: "Team size",
                type: "select",
                required: true,
                options: [
                  { value: "1", label: "Just me" },
                  { value: "2-10", label: "2 to 10" },
                  { value: "11-50", label: "11 to 50" },
                  { value: "50+", label: "More than 50" },
                ],
              },
            ],
          },
          {
            id: "why",
            title: "What for",
            fields: [
              { name: "use", label: "What are you building?", type: "textarea", hint: "A sentence is plenty.", placeholder: "A dashboard for..." },
            ],
          },
        ]}
      />
    </div>
  )
}
