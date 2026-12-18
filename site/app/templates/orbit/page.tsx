import type { Metadata } from "next"

import { OrbitSaasStarterKitTemplate } from "@/components/templates/orbit-saas-starter-kit"

export const metadata: Metadata = {
  title: "Orbit — SaaS Starter Kit — Garnet UI",
  description:
    "Fullstack SaaS app shell composed from Garnet components: onboarding spotlight, OTP and password setup, role matrix, API key vault, SSO domain verification, billing and an audit log.",
}

export default function OrbitSaasStarterKitPage() {
  return <OrbitSaasStarterKitTemplate />
}
