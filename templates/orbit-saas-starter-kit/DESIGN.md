# Orbit SaaS Starter Kit (`orbit-saas-starter-kit`)

- **Reference shape:** the Next.js SaaS boilerplate tier. No shadcn.io Pro equivalent.
- **Visual System:** Cool blue-black — `#0a0c10` canvas, `#11141a` / `#161a21` surfaces, `rgba(236, 238, 242, 0.1)` hairlines, `#eceef2` ink, **`#0ea5e9`** sky accent. `--accent` is re-scoped on the root.
- **Category:** Fullstack App Shell & Auth
- **Status:** Production Ready. Source of truth is `site/components/templates/orbit-saas-starter-kit.{tsx,css}`; published to the registry as `orbit-saas-starter-kit`.
- **Typography:** Display face only for the section H1s at 500 weight; everything else is the sans at 12.5–13.5px with monospace for counts, plan chips, key prefixes and timestamps.

## Shell

Two rows — workspace bar, body — with the body a flex pair of a 228px settings nav and the section stage. Five sections, each the screen a SaaS boilerplate charges for.

1. **Workspace bar (`AvatarGroup` + `NotificationInboxDrawer`):** workspace switcher with its plan chip, member stack, and a notification bell whose badge springs on each change.
2. **Setup (`MultiStepOnboardingSpotlight` + `OtpInput` + `PasswordStrength`):** a four-step checklist over paired email-verification and password panels. The OTP goes to `verifying` then resolves, and rejects `000000` so the error state is reachable; the password meter segments against its rules.
3. **Team (`RbacMatrix`):** six resources against four roles with real inheritance — the three override badges are the only cells that genuinely disagree with what they inherit, which is the whole point of the component.
4. **Access (`ApiKeyVault` + `SsoVerifier`):** one-time key reveal over DNS-proved domain verification, each record field its own copy target.
5. **Billing (`UsagePricingCard` + `RenewalLedgerCalendar`):** seat-based pricing beside a month of renewals, so the number and the date it lands sit together.
6. **Audit (`AuditTrail`):** five privileged actions filterable by outcome, including a blocked billing view and an escalated seat-limit event. Recording the refusals is the difference between an audit log and an activity feed.

## Motion

The nav animates on a width spring under `AnimatePresence`, falling back to a 0.1s fade under `useReducedMotion`. Everything else is the components' own motion; the stylesheet drops the remaining transitions under `prefers-reduced-motion`.

## Layout note

The body is flex rather than grid, for the reason recorded in SyncBoard's design file: an `auto` grid track sizes to its content's max-content width and starves the sibling column when a rail animates its own width.

## Component built for this template

**`notification-inbox-drawer`** did not exist and was built here. It works with either parent-owned or component-owned read state from the same props — supply `onRead` and the parent owns it, omit it and the component tracks it — so the same component serves a prototype and a production app without a rewrite. Day headings stick while the list scrolls, and the badge is keyed by its own count so going from three to two is a visible movement.
