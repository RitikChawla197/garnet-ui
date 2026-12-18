import type { Metadata } from "next"

import { LedgerFinopsBillingPortalTemplate } from "@/components/templates/ledger-finops-billing-portal"

export const metadata: Metadata = {
  title: "Ledger — FinOps & Billing Portal — Garnet UI",
  description:
    "Billing and cost analytics portal composed from Garnet components: live value meters, a budget burn forecast, cost breakdowns, a pivot table, invoices, renewals and an ROI calculator.",
}

export default function LedgerFinopsBillingPortalPage() {
  return <LedgerFinopsBillingPortalTemplate />
}
