# Sentinel AI Governance Console (`sentinel-ai-governance-console`)

- **Paid Market Equivalent:** $179 (WorkOS / Vanta / Enterprise FinOps Dashboard)
- **Category:** Enterprise Trust, Guardrails & FinOps
- **Status:** Design Ready (`template.tsx` + `template.css`)

## Console Sections & Garnet Components
1. **Live Health & Guardrail Radar (`AnimatedGauge` + `SonarRadarSweep`)** — Overshoot threshold needle tracking capacity SLO beside live policy anomaly sonar.
2. **Policy & PII Protection (`PolicyViolation` + `PiiRedaction` + `ToolPermission` + `QuotaRateLimit`)** — Guardrail alert banner, role-gated PII reveal controls, scoped read/exec approval, and API quota fallback status.
3. **Audit & FinOps Attribution (`AuditTrail` + `CostUsageDashboard`)** — Chronological event table with JSON export paired with 7d/30d team & model cost attribution.
