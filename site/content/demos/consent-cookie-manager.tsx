"use client"

import { ConsentCookieManager } from "@/components/ui/consent-cookie-manager"

export function ConsentCookieManagerDemo() {
  return (
    <div className="demo-center">
      <ConsentCookieManager
        policyVersion="v2.4"
        categories={[
          {
            id: "necessary",
            label: "Strictly Necessary",
            description: "Session tokens, CSRF protection, and login state.",
            required: true,
          },
          {
            id: "analytics",
            label: "Analytics",
            description: "Privacy-safe route timing and usage counts.",
            defaultEnabled: true,
          },
          {
            id: "personalization",
            label: "Personalization",
            description: "Remembers workspace accent and layout density.",
            defaultEnabled: false,
          },
        ]}
      />
    </div>
  )
}

export default ConsentCookieManagerDemo
