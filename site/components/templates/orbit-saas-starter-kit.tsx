"use client"

import * as React from "react"
import "./orbit-saas-starter-kit.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { AvatarGroup, type AvatarMember } from "@/components/ui/avatar-group"
import { NotificationInboxDrawer, type InboxNotification } from "@/components/ui/notification-inbox-drawer"
import { MultiStepOnboardingSpotlight, type OnboardingSpotlightStep } from "@/components/ui/multi-step-onboarding-spotlight"
import { OtpInput } from "@/components/ui/otp-input"
import { PasswordStrength } from "@/components/ui/password-strength"
import { RbacMatrix, type RbacRole, type RbacResource, type RbacValue } from "@/components/ui/rbac-permission-matrix"
import { ApiKeyVault, type ApiKey, type ApiKeyScope } from "@/components/ui/api-key-vault"
import { SsoVerifier, type DnsRecord } from "@/components/ui/sso-domain-verifier"
import { UsagePricingCard } from "@/components/ui/usage-pricing-card"
import { RenewalLedgerCalendar, type RenewalEvent } from "@/components/ui/renewal-ledger-calendar"
import { AuditTrail, type AuditEvent } from "@/components/ui/audit-trail"

/* --------------------------------------------------------------------- data */

const MEMBERS: AvatarMember[] = [
  { id: "m1", name: "Ada Okafor", role: "Owner", initials: "AO", color: "#0ea5e9", presence: "online" },
  { id: "m2", name: "Tomas Reiner", role: "Admin", initials: "TR", color: "#8b5cf6", presence: "online" },
  { id: "m3", name: "Lin Wei", role: "Member", initials: "LW", color: "#3dd68c", presence: "busy" },
  { id: "m4", name: "Sana Rahimi", role: "Member", initials: "SR", color: "#f5a524", presence: "away" },
  { id: "m5", name: "Jonas Vik", role: "Guest", initials: "JV", color: "#f0509a", presence: "offline" },
]

const INBOX: InboxNotification[] = [
  { id: "n1", title: "Tomas accepted your invitation", atLabel: "12m", group: "Today", kind: "system", actor: "Tomas Reiner" },
  { id: "n2", title: "SSO verification pending", body: "The TXT record for acme.dev has not propagated yet.", atLabel: "1h", group: "Today", kind: "alert" },
  { id: "n3", title: "Seat limit reached", body: "You are using 5 of 5 seats on the Team plan.", atLabel: "4h", group: "Today", kind: "alert" },
  { id: "n4", title: "Ada mentioned you in Access", atLabel: "Tue", group: "Earlier", kind: "mention", actor: "Ada Okafor", read: true },
]

const ONBOARDING: OnboardingSpotlightStep[] = [
  { id: "o1", targetLabel: "Workspace", title: "Name your workspace", description: "This is what your team sees in the switcher and on invitations." },
  { id: "o2", targetLabel: "Invite", title: "Bring in two people", description: "Workspaces with at least three members keep using the product twice as long." },
  { id: "o3", targetLabel: "Access", title: "Pick a role model", description: "Start from Member and open up from there. It is easier than locking down later." },
  { id: "o4", targetLabel: "Billing", title: "Add a card when you are ready", description: "The trial runs for fourteen days and does not need one." },
]

const ROLES: RbacRole[] = [
  { id: "owner", name: "Owner", locked: true },
  { id: "admin", name: "Admin", inheritsFrom: "owner" },
  { id: "member", name: "Member", inheritsFrom: "admin" },
  { id: "guest", name: "Guest", inheritsFrom: "member" },
]

const RESOURCES: RbacResource[] = [
  { id: "billing", label: "Billing", group: "workspace" },
  { id: "members", label: "Members", group: "workspace" },
  { id: "keys", label: "API keys", group: "security" },
  { id: "sso", label: "SSO settings", group: "security" },
  { id: "projects", label: "Projects", group: "content" },
  { id: "exports", label: "Data export", group: "content" },
]

const RBAC: RbacValue = {
  owner: { billing: "allow", members: "allow", keys: "allow", sso: "allow", projects: "allow", exports: "allow" },
  admin: { billing: "deny" },
  member: { projects: "allow", keys: "deny" },
  guest: { projects: "allow", exports: "deny" },
}

const SCOPES: ApiKeyScope[] = [
  { id: "read", label: "read", description: "Fetch records" },
  { id: "write", label: "write", description: "Create and update records" },
  { id: "admin", label: "admin", description: "Manage members and keys" },
]

const KEYS: ApiKey[] = [
  { id: "k1", name: "Production", prefix: "orb_live_", last4: "a91f", scopes: ["read", "write"], createdLabel: "Mar 4", expiresLabel: "never", lastUsedLabel: "3m ago" },
  { id: "k2", name: "CI runner", prefix: "orb_test_", last4: "7c02", scopes: ["read"], createdLabel: "Feb 11", expiresLabel: "Apr 11", lastUsedLabel: "2d ago" },
]

const DNS: DnsRecord[] = [
  { type: "TXT", name: "_orbit-verify.acme.dev", value: "orbit-domain-verification=4c91ae7f2b8d", ttl: "3600" },
]

const RENEWALS: RenewalEvent[] = [
  { day: 3, title: "Seat true-up", amount: "$48", tone: "accent" },
  { day: 11, title: "Usage overage", amount: "$12", tone: "warn" },
  { day: 18, title: "Team plan", amount: "$240", tone: "ok" },
  { day: 26, title: "Support add-on", amount: "$60", tone: "accent" },
]

const AUDIT: AuditEvent[] = [
  { id: "a1", timestamp: "00:14:02", actor: "ada@acme.dev", actorType: "human", action: "rotated API key", target: "orb_live_…a91f", outcome: "allowed" },
  { id: "a2", timestamp: "00:09:41", actor: "ci-runner", actorType: "agent", action: "created export", target: "projects.csv", outcome: "allowed" },
  { id: "a3", timestamp: "23:51:17", actor: "jonas@partner.io", actorType: "human", action: "viewed billing", target: "invoices", outcome: "blocked" },
  { id: "a4", timestamp: "23:30:08", actor: "system", actorType: "system", action: "seat limit reached", target: "team plan", outcome: "escalated" },
  { id: "a5", timestamp: "22:04:55", actor: "tomas@acme.dev", actorType: "human", action: "changed role", target: "lin@acme.dev → Member", outcome: "allowed" },
]

const NAV = [
  { id: "setup", label: "Setup", hint: "4 steps" },
  { id: "team", label: "Team", hint: "5" },
  { id: "access", label: "Access", hint: "2 keys" },
  { id: "billing", label: "Billing", hint: "Team" },
  { id: "audit", label: "Audit", hint: "today" },
] as const

type Section = (typeof NAV)[number]["id"]

/* ----------------------------------------------------------------- template */

export function OrbitSaasStarterKitTemplate() {
  const reduced = Boolean(useReducedMotion())
  const [section, setSection] = React.useState<Section>("setup")
  const [navOpen, setNavOpen] = React.useState(true)
  const [rbac, setRbac] = React.useState<RbacValue>(RBAC)
  const [keys, setKeys] = React.useState<ApiKey[]>(KEYS)
  const [inbox, setInbox] = React.useState(INBOX)
  const [password, setPassword] = React.useState("")
  const [otpStatus, setOtpStatus] = React.useState<"idle" | "verifying" | "error" | "success">("idle")

  return (
    <div className="gt-orb" data-theme="dark">
      {/* ------------------------------------------------------------ top */}
      <header className="gt-orb__top">
        <div className="gt-orb__top-left">
          <button
            type="button"
            className="gt-orb__icon"
            aria-label={navOpen ? "Hide navigation" : "Show navigation"}
            aria-expanded={navOpen}
            onClick={() => setNavOpen((v) => !v)}
          >
            <span className="gt-orb__icon-bars" aria-hidden />
          </button>
          <span className="gt-orb__brand">
            <span className="gt-orb__brand-mark" aria-hidden />
            Orbit
          </span>
          <button type="button" className="gt-orb__workspace">
            Acme Inc
            <span className="gt-orb__workspace-plan">Team</span>
            <span className="gt-orb__chev" aria-hidden>
              ⌄
            </span>
          </button>
        </div>

        <div className="gt-orb__top-right">
          <AvatarGroup members={MEMBERS} maxVisible={4} />
          <NotificationInboxDrawer
            notifications={inbox}
            onRead={(id) => setInbox((xs) => xs.map((x) => (x.id === id ? { ...x, read: true } : x)))}
            onReadAll={() => setInbox((xs) => xs.map((x) => ({ ...x, read: true })))}
          />
          <button type="button" className="gt-orb__btn gt-orb__btn--primary">Invite</button>
        </div>
      </header>

      {/* ----------------------------------------------------------- body */}
      <div className="gt-orb__body">
        <AnimatePresence initial={false}>
          {navOpen && (
            <motion.nav
              className="gt-orb__nav"
              aria-label="Settings"
              initial={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { width: 228, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
              transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 340, damping: 34 }}
            >
              <div className="gt-orb__nav-in">
                {NAV.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="gt-orb__nav-item"
                    data-on={section === item.id ? "true" : "false"}
                    aria-current={section === item.id ? "page" : undefined}
                    onClick={() => setSection(item.id)}
                  >
                    <span>{item.label}</span>
                    <span className="gt-orb__nav-hint">{item.hint}</span>
                  </button>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        <main className="gt-orb__main">
          <div className="gt-orb__stage">
            {section === "setup" && (
              <div className="gt-orb__stack">
                <header className="gt-orb__head">
                  <h1 className="gt-orb__h1">Finish setting up</h1>
                  <p className="gt-orb__lede">Four steps. None of them need a card.</p>
                </header>
                <MultiStepOnboardingSpotlight steps={ONBOARDING} />

                <div className="gt-orb__cols">
                  <section className="gt-orb__panel">
                    <div className="gt-orb__panel-head">Verify your email</div>
                    <div className="gt-orb__panel-body">
                      <p className="gt-orb__note">We sent a six-digit code to ada@acme.dev.</p>
                      <OtpInput
                        length={6}
                        status={otpStatus}
                        autoFocus={false}
                        label="Verification code"
                        onComplete={async (code) => {
                          setOtpStatus("verifying")
                          await new Promise((r) => setTimeout(r, 700))
                          setOtpStatus(code === "000000" ? "error" : "success")
                        }}
                      />
                    </div>
                  </section>

                  <section className="gt-orb__panel">
                    <div className="gt-orb__panel-head">Set a password</div>
                    <div className="gt-orb__panel-body">
                      <p className="gt-orb__note">Or skip it and use the magic link every time.</p>
                      <PasswordStrength
                        value={password}
                        onChange={setPassword}
                        label="New password"
                        autoComplete="new-password"
                        showToggle
                      />
                    </div>
                  </section>
                </div>
              </div>
            )}

            {section === "team" && (
              <div className="gt-orb__stack">
                <header className="gt-orb__head">
                  <h1 className="gt-orb__h1">Team &amp; roles</h1>
                  <p className="gt-orb__lede">
                    Roles inherit downward. A faint mark means a role is taking the permission from its parent.
                  </p>
                </header>
                <RbacMatrix roles={ROLES} resources={RESOURCES} value={rbac} onChange={setRbac} />
              </div>
            )}

            {section === "access" && (
              <div className="gt-orb__stack">
                <header className="gt-orb__head">
                  <h1 className="gt-orb__h1">Access</h1>
                  <p className="gt-orb__lede">Keys are shown once. Domains are proved with DNS.</p>
                </header>
                <ApiKeyVault
                  keys={keys}
                  scopes={SCOPES}
                  title="API keys"
                  onRevoke={(id) => setKeys((k) => k.filter((x) => x.id !== id))}
                  onCreate={async (draft) => {
                    await new Promise((r) => setTimeout(r, 400))
                    const secret = `orb_live_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
                    setKeys((k) => [
                      {
                        id: `k${Date.now()}`,
                        name: draft.name,
                        prefix: "orb_live_",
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
                <SsoVerifier
                  domain="acme.dev"
                  records={DNS}
                  idp={{
                    name: "Okta SAML",
                    entityId: "urn:orbit:sp:acme",
                    acsUrl: "https://auth.orbit.dev/saml/acs/acme",
                  }}
                  onVerify={async () => {
                    await new Promise((r) => setTimeout(r, 1500))
                    return true
                  }}
                />
              </div>
            )}

            {section === "billing" && (
              <div className="gt-orb__stack">
                <header className="gt-orb__head">
                  <h1 className="gt-orb__h1">Billing</h1>
                  <p className="gt-orb__lede">Seats are trued up on the 3rd. Nothing is charged twice.</p>
                </header>
                <div className="gt-orb__cols">
                  <UsagePricingCard
                    tierName="Team"
                    badge="Current"
                    baseMonthly={48}
                    perSeatMonthly={12}
                    annualDiscountPct={20}
                    minSeats={1}
                    maxSeats={25}
                    defaultSeats={5}
                    ctaLabel="Update plan"
                  />
                  <RenewalLedgerCalendar monthLabel="December 2026" events={RENEWALS} startOffset={2} daysInMonth={31} />
                </div>
              </div>
            )}

            {section === "audit" && (
              <div className="gt-orb__stack">
                <header className="gt-orb__head">
                  <h1 className="gt-orb__h1">Audit log</h1>
                  <p className="gt-orb__lede">Every privileged action, including the ones that were refused.</p>
                </header>
                <AuditTrail events={AUDIT} />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default OrbitSaasStarterKitTemplate
