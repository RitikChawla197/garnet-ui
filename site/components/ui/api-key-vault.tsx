"use client"

import * as React from "react"
import "./api-key-vault.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface ApiKeyScope {
  id: string
  label: string
  description?: string
}

export interface ApiKey {
  id: string
  name: string
  /** Everything before the masked body, e.g. "sk_live_". */
  prefix: string
  /** The only part of the secret that is ever shown again. */
  last4: string
  scopes: string[]
  createdLabel?: string
  expiresLabel?: string
  lastUsedLabel?: string
}

export interface KeyDraft {
  name: string
  scopes: string[]
  expiry: string
}

export interface KeyCreateFormProps {
  scopes: ApiKeyScope[]
  expiryPresets?: { id: string; label: string }[]
  onSubmit: (draft: KeyDraft) => void
  onCancel: () => void
  busy?: boolean
  className?: string
}

const DEFAULT_EXPIRY = [
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
  { id: "never", label: "No expiry" },
]

export function KeyCreateForm({
  scopes,
  expiryPresets = DEFAULT_EXPIRY,
  onSubmit,
  onCancel,
  busy = false,
  className = "",
}: KeyCreateFormProps) {
  const [name, setName] = React.useState("")
  const [picked, setPicked] = React.useState<string[]>([])
  const [expiry, setExpiry] = React.useState(expiryPresets[1]?.id ?? expiryPresets[0]?.id ?? "30d")

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((s) => s !== id) : [...p, id]))

  const valid = name.trim().length > 0 && picked.length > 0

  return (
    <form
      className={`rg-akv__form ${className}`.trim()}
      onSubmit={(e) => {
        e.preventDefault()
        if (valid && !busy) onSubmit({ name: name.trim(), scopes: picked, expiry })
      }}
    >
      <label className="rg-akv__field">
        <span className="rg-akv__field-label">Key name</span>
        <input
          className="rg-akv__input"
          value={name}
          placeholder="Production server"
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
      </label>

      <div className="rg-akv__field">
        <span className="rg-akv__field-label">Scopes</span>
        <div className="rg-akv__scopes">
          {scopes.map((s) => (
            <button
              key={s.id}
              type="button"
              className="rg-akv__scope"
              data-on={picked.includes(s.id) ? "true" : "false"}
              onClick={() => toggle(s.id)}
              title={s.description}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rg-akv__field">
        <span className="rg-akv__field-label">Expires</span>
        <div className="rg-akv__scopes">
          {expiryPresets.map((p) => (
            <button
              key={p.id}
              type="button"
              className="rg-akv__scope"
              data-on={expiry === p.id ? "true" : "false"}
              onClick={() => setExpiry(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rg-akv__form-actions">
        <button type="button" className="rg-akv__ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="rg-akv__primary" disabled={!valid || busy}>
          {busy ? "Creating…" : "Create key"}
        </button>
      </div>
    </form>
  )
}

export interface ApiKeyVaultProps {
  keys: ApiKey[]
  scopes: ApiKeyScope[]
  expiryPresets?: { id: string; label: string }[]
  /** Return the full secret. It is shown once and never again. */
  onCreate?: (draft: KeyDraft) => string | Promise<string>
  onRevoke?: (id: string) => void
  title?: string
  className?: string
}

function randomSecret(prefix = "sk_live_") {
  const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  const bytes = new Uint8Array(32)
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes)
  let out = ""
  for (const b of bytes) out += alphabet[b % alphabet.length]
  return prefix + out
}

export function ApiKeyVault({
  keys,
  scopes,
  expiryPresets,
  onCreate,
  onRevoke,
  title = "API keys",
  className = "",
}: ApiKeyVaultProps) {
  const reduce = Boolean(useReducedMotion())
  const [creating, setCreating] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [secret, setSecret] = React.useState<string | null>(null)
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const submit = async (draft: KeyDraft) => {
    setBusy(true)
    try {
      const made = onCreate ? await onCreate(draft) : randomSecret()
      setSecret(made)
      setCreating(false)
    } finally {
      setBusy(false)
    }
  }

  const copy = async () => {
    if (!secret) return
    try {
      await navigator.clipboard.writeText(secret)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className={`rg-akv ${className}`.trim()}>
      <div className="rg-akv__head">
        <span className="rg-akv__title">{title}</span>
        {!creating && !secret && (
          <button type="button" className="rg-akv__primary rg-akv__primary--sm" onClick={() => setCreating(true)}>
            New key
          </button>
        )}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {secret ? (
          <motion.div
            key="reveal"
            className="rg-akv__reveal"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(5px)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 380, damping: 32 }}
          >
            <div className="rg-akv__reveal-head">
              <span className="rg-akv__reveal-title">Copy it now</span>
              <span className="rg-akv__reveal-sub">This secret is shown once and cannot be retrieved.</span>
            </div>
            <div className="rg-akv__secret">
              <code className="rg-akv__secret-text">{secret}</code>
              <button type="button" className="rg-akv__copy" data-copied={copied ? "true" : "false"} onClick={copy}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <button type="button" className="rg-akv__ghost" onClick={() => setSecret(null)}>
              I&rsquo;ve stored it
            </button>
          </motion.div>
        ) : creating ? (
          <motion.div
            key="form"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 380, damping: 32 }}
          >
            <KeyCreateForm
              scopes={scopes}
              expiryPresets={expiryPresets}
              busy={busy}
              onSubmit={submit}
              onCancel={() => setCreating(false)}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ul className="rg-akv__list">
        {keys.map((k) => (
          <li key={k.id} className="rg-akv__row">
            <div className="rg-akv__row-main">
              <span className="rg-akv__name">{k.name}</span>
              <code className="rg-akv__masked">
                {k.prefix}
                <span className="rg-akv__mask" aria-label="hidden">
                  {"•".repeat(12)}
                </span>
                {k.last4}
              </code>
            </div>

            <div className="rg-akv__row-meta">
              <span className="rg-akv__chips">
                {k.scopes.map((s) => (
                  <span key={s} className="rg-akv__chip">
                    {scopes.find((x) => x.id === s)?.label ?? s}
                  </span>
                ))}
              </span>
              <span className="rg-akv__dates">
                {k.createdLabel && <span>created {k.createdLabel}</span>}
                {k.expiresLabel && <span>expires {k.expiresLabel}</span>}
                {k.lastUsedLabel && <span>used {k.lastUsedLabel}</span>}
              </span>
            </div>

            {onRevoke && (
              <button type="button" className="rg-akv__revoke" onClick={() => onRevoke(k.id)}>
                Revoke
              </button>
            )}
          </li>
        ))}
        {keys.length === 0 && <li className="rg-akv__empty">No keys yet.</li>}
      </ul>
    </div>
  )
}

export default ApiKeyVault
