import type { Metadata } from "next"

import { VectorDocsTechnicalDocsTemplate } from "@/components/templates/vectordocs-technical-docs"

export const metadata: Metadata = {
  title: "VectorDocs — Technical Documentation — Garnet UI",
  description: "Documentation portal: command palette, API explorer and code comparison.",
}

export default function VectorDocsTechnicalDocsPage() {
  return <VectorDocsTechnicalDocsTemplate />
}
