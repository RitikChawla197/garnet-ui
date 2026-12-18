"use client"

import { Combobox, type ComboboxOption } from "@/components/ui/combobox"

const COMBO_OPTIONS: ComboboxOption[] = [
  { value: "claude-sonnet", label: "Claude Sonnet", hint: "Balanced" },
  { value: "gpt-4.1", label: "GPT-4.1", hint: "Reasoning" },
  { value: "gemini-2.5", label: "Gemini 2.5", hint: "Long ctx" },
  { value: "llama-3.3", label: "Llama 3.3", hint: "Open weights" },
]

export function ComboboxDemo() {
  const handleAsyncSearch = (q: string) =>
    new Promise<ComboboxOption[]>((resolve) => {
      window.setTimeout(() => {
        const clean = q.trim().toLowerCase()
        resolve(
          clean
            ? COMBO_OPTIONS.filter(
                (o) => o.label.toLowerCase().includes(clean) || (o.hint?.toLowerCase().includes(clean) ?? false),
              )
            : COMBO_OPTIONS,
        )
      }, 180)
    })

  return (
    <div className="demo-center">
      <Combobox
        multiple
        inline
        defaultValue={["claude-sonnet", "gemini-2.5"]}
        options={COMBO_OPTIONS}
        onSearch={handleAsyncSearch}
        maxListHeight={98}
        placeholder="Filter models…"
      />
    </div>
  )
}

export default ComboboxDemo
