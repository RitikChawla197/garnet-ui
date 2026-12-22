"use client"

import * as React from "react"
import { MentionTextarea, type MentionPerson } from "@/components/ui/mention-textarea"

const PEOPLE: MentionPerson[] = [
  { id: "1", name: "Priya Raghavan", handle: "priya", meta: "Design" },
  { id: "2", name: "Tomas Lindqvist", handle: "tomas", meta: "Platform" },
  { id: "3", name: "Amara Okafor", handle: "amara", meta: "Research" },
  { id: "4", name: "Wei Chen", handle: "wei", meta: "Infra" },
  { id: "5", name: "Noor Haddad", handle: "noor", meta: "Design" },
  { id: "6", name: "Diego Salas", handle: "diego", meta: "Support" },
]

export function MentionTextareaDemo() {
  const [text, setText] = React.useState("Ship note: the stepper lands tomorrow. ")
  return (
    <div className="demo-center">
      <div style={{ width: "100%", maxWidth: 390 }}>
        <MentionTextarea
          people={PEOPLE}
          value={text}
          onChange={(t) => setText(t)}
          maxLength={280}
          rows={4}
        />
      </div>
    </div>
  )
}

export default MentionTextareaDemo
