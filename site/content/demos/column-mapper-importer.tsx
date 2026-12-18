"use client"

import * as React from "react"
import { CsvMapper, type SourceColumn, type TargetField } from "@/components/ui/column-mapper-importer"

const COLUMNS: SourceColumn[] = [
  { name: "Full Name", samples: ["Ada Lovelace", "Grace Hopper"] },
  { name: "email_address", samples: ["ada@acme.dev", "grace@acme.dev"] },
  { name: "Company", samples: ["Analytical Eng.", "US Navy"] },
  { name: "Phone", samples: ["+44 20 7946 0958"] },
  { name: "signup date", samples: ["2026-01-14", "2026-02-02"] },
  { name: "utm_source", samples: ["newsletter", "organic"] },
]

const SCHEMA: TargetField[] = [
  { id: "name", label: "Name", type: "string", required: true },
  { id: "email", label: "Email", type: "email", required: true },
  { id: "company", label: "Company", type: "string" },
  { id: "phone", label: "Phone", type: "string" },
  { id: "created", label: "Created at", type: "date" },
]

export function ColumnMapperImporterDemo() {
  return (
    <div className="demo-center">
      <CsvMapper
        columns={COLUMNS}
        schema={SCHEMA}
        fileName="contacts-export.csv"
        onConfirm={() => undefined}
      />
    </div>
  )
}

export default ColumnMapperImporterDemo
