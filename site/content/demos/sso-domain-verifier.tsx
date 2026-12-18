"use client"

import * as React from "react"
import { SsoVerifier, type DnsRecord } from "@/components/ui/sso-domain-verifier"

const RECORDS: DnsRecord[] = [
  {
    type: "TXT",
    name: "_garnet-verify.acme.dev",
    value: "garnet-site-verification=8f3b91ac2d7e4056",
    ttl: "3600",
  },
]

export function SsoDomainVerifierDemo() {
  const [attempts, setAttempts] = React.useState(0)

  return (
    <div className="demo-center">
      <SsoVerifier
        key={attempts}
        domain="acme.dev"
        records={RECORDS}
        idp={{
          name: "Okta SAML",
          entityId: "urn:garnet:sp:acme",
          acsUrl: "https://auth.garnet.dev/saml/acs/acme",
        }}
        onVerify={async () => {
          await new Promise((r) => setTimeout(r, 1600))
          return true
        }}
      />
      <button className="ctl" onClick={() => setAttempts((a) => a + 1)}>
        Reset
      </button>
    </div>
  )
}

export default SsoDomainVerifierDemo
