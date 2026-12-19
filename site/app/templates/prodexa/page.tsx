import type { Metadata } from "next"

import { ProdexaWorkspaceSaasTemplate } from "@/components/templates/prodexa-workspace-saas"

export const metadata: Metadata = {
  title: "Prodexa — Workspace SaaS — Garnet UI",
  description:
    "A light workspace SaaS landing page composed from Garnet components: collaborative cursors behind the hero, a tablet frame running a live board, feature grid, integration tiles, reviews, pricing and FAQ.",
}

export default function ProdexaWorkspaceSaasPage() {
  return <ProdexaWorkspaceSaasTemplate />
}
