"use client"

import * as React from "react"
import { ApiKeyVault, type ApiKey, type ApiKeyScope } from "@/components/ui/api-key-vault"

const SCOPES: ApiKeyScope[] = [
  { id: "read", label: "read", description: "Fetch records" },
  { id: "write", label: "write", description: "Create and update records" },
  { id: "delete", label: "delete", description: "Remove records" },
  { id: "billing", label: "billing", description: "Read invoices and usage" },
]

const INITIAL: ApiKey[] = [
  {
    id: "k1",
    name: "Production server",
    prefix: "sk_live_",
    last4: "4f2a",
    scopes: ["read", "write"],
    createdLabel: "Mar 4",
    expiresLabel: "never",
    lastUsedLabel: "2m ago",
  },
  {
    id: "k2",
    name: "Staging worker",
    prefix: "sk_test_",
    last4: "91cd",
    scopes: ["read"],
    createdLabel: "Feb 19",
    expiresLabel: "Apr 19",
    lastUsedLabel: "6d ago",
  },
]

export function ApiKeyVaultDemo() {
  const [keys, setKeys] = React.useState<ApiKey[]>(INITIAL)

  return (
    <div className="demo-center">
      <ApiKeyVault
        keys={keys}
        scopes={SCOPES}
        onRevoke={(id) => setKeys((k) => k.filter((x) => x.id !== id))}
        onCreate={async (draft) => {
          await new Promise((r) => setTimeout(r, 420))
          const secret = `sk_live_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
          setKeys((k) => [
            {
              id: `k${k.length + 1}${Date.now()}`,
              name: draft.name,
              prefix: "sk_live_",
              last4: secret.slice(-4),
              scopes: draft.scopes,
              createdLabel: "just now",
              expiresLabel: draft.expiry === "never" ? "never" : `in ${draft.expiry}`,
            },
            ...k,
          ])
          return secret
        }}
      />
    </div>
  )
}

export default ApiKeyVaultDemo
