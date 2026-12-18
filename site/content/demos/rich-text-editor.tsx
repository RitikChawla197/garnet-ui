"use client"

import { RichTextEditor } from "@/components/ui/rich-text-editor"

export function RichTextEditorDemo() {
  return (
    <div className="demo-center">
      <RichTextEditor
        defaultTitle="Q4 Retention Spec"
        defaultBody="Audit records stay encrypted for"
        comment={{ author: "Maya Lin", note: "Matches EU compliance addendum §4.2." }}
      />
    </div>
  )
}

export default RichTextEditorDemo
