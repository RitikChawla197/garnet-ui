import type { Metadata } from "next"

import { ParcelCheckoutFlowTemplate } from "@/components/templates/parcel-checkout-flow"

export const metadata: Metadata = {
  title: "Parcel — Checkout Flow — Garnet UI",
  description:
    "A four-screen checkout composed from Garnet components: cart with live quantity stepping, promo codes, a country-aware address form, card entry with Luhn and brand detection, and a running order summary that updates as you go.",
}

export default function ParcelCheckoutPage() {
  return <ParcelCheckoutFlowTemplate />
}
