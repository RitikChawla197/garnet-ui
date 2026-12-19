import type { Metadata } from "next"

import { SpheruleGrowthSaasTemplate } from "@/components/templates/spherule-growth-saas"

export const metadata: Metadata = {
  title: "Spherule — Social Growth SaaS — Garnet UI",
  description:
    "A light social-growth SaaS landing page composed from Garnet components: dismissible promo bar, floating proof badges, feature grid, numbered steps, outcome stories, pricing, FAQ and a testimonial marquee.",
}

export default function SpheruleGrowthSaasPage() {
  return <SpheruleGrowthSaasTemplate />
}
