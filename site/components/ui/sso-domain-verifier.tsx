"use client"

import * as React from "react"
import "./sso-domain-verifier.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type VerifyStatus = "pending" | "checking" | "verified" | "failed"

export interface DnsRecord {
  type: "TXT" | "CNAME" | "MX"
  name: string
  value: string
  ttl?: string
}

export interface DnsRecordRowProps {
  record: DnsRecord
  className?: string
}

function useCopy() {
  const [copied, setCopied] = React.useState<string | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const copy = React.useCallback(async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(null), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }, [])

  return { copied, copy }
}

export function DnsRecordRow({ record, className = "" }: DnsRecordRowProps) {
  const { copied, copy } = useCopy()
  return (
    <div className={`rg-sso__rec ${className}`.trim()}>
      <div className="rg-sso__rec-cell">
        <span className="rg-sso__rec-key">type</span>
        <span className="rg-sso__rec-val">{record.type}</span>
      </div>
      <div className="rg-sso__rec-cell">
        <span className="rg-sso__rec-key">name</span>
        <button
          type="button"
          className="rg-sso__rec-copy"
          data-copied={copied === "name" ? "true" : "false"}
          onClick={() => copy(record.name, "name")}
        >
          <span className="rg-sso__rec-val">{record.name}</span>
          <span className="rg-sso__rec-icon" aria-hidden>
            {copied === "name" ? "✓" : "⧉"}
          </span>
        </button>
      </div>
      <div className="rg-sso__rec-cell rg-sso__rec-cell--wide">
        <span className="rg-sso__rec-key">value</span>
        <button
          type="button"
          className="rg-sso__rec-copy"
          data-copied={copied === "value" ? "true" : "false"}
          onClick={() => copy(record.value, "value")}
        >
          <span className="rg-sso__rec-val">{record.value}</span>
          <span className="rg-sso__rec-icon" aria-hidden>
            {copied === "value" ? "✓" : "⧉"}
          </span>
        </button>
      </div>
      {record.ttl && (
        <div className="rg-sso__rec-cell">
          <span className="rg-sso__rec-key">ttl</span>
          <span className="rg-sso__rec-val">{record.ttl}</span>
        </div>
      )}
    </div>
  )
}

export interface SsoVerifierProps {
  domain: string
  records: DnsRecord[]
  /** Supply to control the status. Omit and the component tracks it from onVerify. */
  status?: VerifyStatus
  /** Resolve true to verify, false to fail. */
  onVerify?: () => boolean | Promise<boolean>
  /** Shown locked once the domain verifies. */
  idp?: { name: string; entityId: string; acsUrl: string }
  failedHint?: string
  className?: string
}

const STEPS = ["Add DNS record", "Verify domain", "Connect IdP"]

export function SsoVerifier({
  domain,
  records,
  status,
  onVerify,
  idp,
  failedHint = "Record not found yet. DNS can take up to an hour to propagate.",
  className = "",
}: SsoVerifierProps) {
  const reduce = Boolean(useReducedMotion())
  const [inner, setInner] = React.useState<VerifyStatus>("pending")
  const s = status ?? inner
  const { copied, copy } = useCopy()

  const step = s === "verified" ? 2 : s === "checking" || s === "failed" ? 1 : 0
  const verified = s === "verified"

  const verify = async () => {
    if (!status) setInner("checking")
    try {
      const ok = await onVerify?.()
      if (!status) setInner(ok === false ? "failed" : "verified")
    } catch {
      if (!status) setInner("failed")
    }
  }

  return (
    <div className={`rg-sso ${className}`.trim()} data-status={s}>
      <div className="rg-sso__head">
        <div className="rg-sso__head-main">
          <span className="rg-sso__domain">{domain}</span>
          <span className="rg-sso__status" data-status={s}>
            <span className="rg-sso__status-dot" aria-hidden />
            {s === "verified" ? "Verified" : s === "checking" ? "Checking…" : s === "failed" ? "Not found" : "Unverified"}
          </span>
        </div>
        <ol className="rg-sso__steps">
          {STEPS.map((label, i) => (
            <li key={label} className="rg-sso__step" data-state={i < step ? "done" : i === step ? "now" : "next"}>
              <span className="rg-sso__step-n">{i < step ? "✓" : i + 1}</span>
              <span className="rg-sso__step-label">{label}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="rg-sso__body">
        <section className="rg-sso__section">
          <h4 className="rg-sso__h">Add this record at your DNS provider</h4>
          <div className="rg-sso__recs">
            {records.map((r, i) => (
              <DnsRecordRow key={`${r.type}-${r.name}-${i}`} record={r} />
            ))}
          </div>
        </section>

        <section className="rg-sso__section">
          <div className="rg-sso__verify">
            <button
              type="button"
              className="rg-sso__primary"
              onClick={verify}
              disabled={s === "checking" || verified}
            >
              {verified ? "Domain verified" : s === "checking" ? "Checking DNS…" : "Verify domain"}
            </button>

            <AnimatePresence mode="wait" initial={false}>
              {s === "checking" && (
                <motion.span
                  key="pulse"
                  className="rg-sso__pulse"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <span className="rg-sso__pulse-ring" aria-hidden />
                  <span className="rg-sso__pulse-text">querying resolvers</span>
                </motion.span>
              )}
              {s === "failed" && (
                <motion.span
                  key="fail"
                  className="rg-sso__hint"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, x: -4 }}
                  animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {failedHint}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </section>

        <AnimatePresence initial={false}>
          {verified && idp && (
            <motion.section
              className="rg-sso__section rg-sso__idp"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(5px)" }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={reduce ? { duration: 0.12 } : { type: "spring", stiffness: 340, damping: 32 }}
            >
              <h4 className="rg-sso__h">
                {idp.name}
                <span className="rg-sso__lock" aria-label="locked">
                  locked
                </span>
              </h4>
              {(
                [
                  ["Entity ID", idp.entityId],
                  ["ACS URL", idp.acsUrl],
                ] as const
              ).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  className="rg-sso__idp-row"
                  data-copied={copied === k ? "true" : "false"}
                  onClick={() => copy(v, k)}
                >
                  <span className="rg-sso__rec-key">{k}</span>
                  <span className="rg-sso__rec-val">{v}</span>
                  <span className="rg-sso__rec-icon" aria-hidden>
                    {copied === k ? "✓" : "⧉"}
                  </span>
                </button>
              ))}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default SsoVerifier
