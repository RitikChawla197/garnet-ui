"use client"

import * as React from "react"
import { PromptBuilder } from "@/components/ui/prompt-template-builder"

export function PromptTemplateBuilderDemo() {
  const [template, setTemplate] = React.useState(
    `You are a support agent for {{product}}.\nAnswer in {{tone}}, no more than {{limit}} words.\n\nCustomer asked: {{question}}`,
  )
  const [values, setValues] = React.useState<Record<string, string>>({
    product: "Garnet",
    tone: "a calm, direct tone",
  })

  return (
    <div className="demo-center">
      <PromptBuilder
        template={template}
        onTemplateChange={setTemplate}
        values={values}
        onValuesChange={setValues}
        maxTokens={120}
      />
    </div>
  )
}

export default PromptTemplateBuilderDemo
