"use client"

import * as React from "react"
import "./slug-input.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type SlugState = "idle" | "checking" | "free" | "taken"

export interface SlugInputProps {
  /** The title to derive from while the field is still tracking it. */
  source?: string
  value?: string
  defaultValue?: string
  onChange?: (slug: string) => void
  /** Resolve true when the slug is available. Debounced before it runs. */
  checkAvailability?: (slug: string) => Promise<boolean>
  /** Shown before the slug, e.g. "acme.com/". Display only. */
  prefix?: string
  maxLength?: number
  disabled?: boolean
  name?: string
  id?: string
  label?: string
  className?: string
}

/**
 * Fold accents rather than dropping them: "Café São Paulo" should become
 * cafe-sao-paulo, not caf-so-paulo.
 */
export function slugify(input: string, maxLength = 80) {
  return input
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "")
}

export function SlugInput({
  source,
  value,
  defaultValue = "",
  onChange,
  checkAvailability,
  prefix,
  maxLength = 80,
  disabled = false,
  name,
  id,
  label = "Slug",
  className,
}: SlugInputProps) {
  const reduce = useReducedMotion()
  const autoId = React.useId()
  const fieldId = id ?? autoId

  const controlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultValue)
  const slug = controlled ? value : internal

  // Tracking stops the moment the field is edited by hand. Silently
  // overwriting someone's deliberate slug when they fix a typo in the
  // title is the behaviour everyone hates.
  const [tracking, setTracking] = React.useState(!defaultValue && !value)
  const [state, setState] = React.useState<SlugState>("idle")

  const commit = React.useCallback(
    (next: string) => {
      if (!controlled) setInternal(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )

  // Follow the source while tracking.
  React.useEffect(() => {
    if (!tracking || source === undefined) return
    const next = slugify(source, maxLength)
    if (next !== slug) commit(next)
  }, [source, tracking, maxLength]) // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced availability check; a stale answer never overwrites a newer one.
  const attempt = React.useRef(0)
  React.useEffect(() => {
    if (!checkAvailability || !slug) {
      setState("idle")
      return
    }
    const mine = ++attempt.current
    setState("checking")
    const t = window.setTimeout(async () => {
      let ok: boolean
      try {
        ok = await checkAvailability(slug)
      } catch {
        ok = false
      }
      if (mine !== attempt.current) return
      setState(ok ? "free" : "taken")
    }, 450)
    return () => window.clearTimeout(t)
  }, [slug, checkAvailability])

  const suggestion = React.useMemo(() => {
    if (state !== "taken") return null
    const m = slug.match(/^(.*?)-(\d+)$/)
    return m ? `${m[1]}-${Number(m[2]) + 1}` : `${slug}-2`
  }, [slug, state])

  return (
    <div className={["rg-slug", className].filter(Boolean).join(" ")} data-disabled={disabled || undefined}>
      <div className="rg-slug__head">
        <label className="rg-slug__label" htmlFor={fieldId}>
          {label}
        </label>
        {!tracking && source !== undefined ? (
          <button
            type="button"
            className="rg-slug__relink"
            disabled={disabled}
            onClick={() => {
              setTracking(true)
              commit(slugify(source, maxLength))
            }}
          >
            Match the title
          </button>
        ) : null}
      </div>

      <div className="rg-slug__box" data-state={state}>
        {prefix ? (
          <span className="rg-slug__prefix" aria-hidden="true">
            {prefix}
          </span>
        ) : null}

        <input
          id={fieldId}
          className="rg-slug__input"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={maxLength}
          value={slug}
          disabled={disabled}
          aria-describedby={`${fieldId}-status`}
          aria-invalid={state === "taken" || undefined}
          onChange={(e) => {
            setTracking(false)
            // Sanitising on the way in means the field can never hold
            // something that is not a valid slug.
            commit(slugify(e.target.value, maxLength))
          }}
        />

        <span className="rg-slug__state" aria-hidden="true">
          <AnimatePresence mode="wait" initial={false}>
            {state === "checking" ? (
              <motion.span
                key="c"
                className="rg-slug__spin"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            ) : state === "free" ? (
              <motion.svg
                key="f"
                viewBox="0 0 16 16"
                initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rg-slug__ok"
              >
                <path d="M3.6 8.3 6.5 11.2 12.4 5.3" />
              </motion.svg>
            ) : state === "taken" ? (
              <motion.svg
                key="t"
                viewBox="0 0 16 16"
                initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="rg-slug__bad"
              >
                <path d="M4.6 4.6 11.4 11.4M11.4 4.6 4.6 11.4" />
              </motion.svg>
            ) : null}
          </AnimatePresence>
        </span>
      </div>

      <p className="rg-slug__status" id={`${fieldId}-status`} role="status" data-tone={state}>
        {state === "checking" ? (
          "Checking…"
        ) : state === "taken" ? (
          <>
            Already taken.{" "}
            {suggestion ? (
              <button
                type="button"
                className="rg-slug__suggest"
                onClick={() => {
                  setTracking(false)
                  commit(suggestion)
                }}
              >
                Use {suggestion}
              </button>
            ) : null}
          </>
        ) : state === "free" ? (
          "Available"
        ) : tracking ? (
          "Follows the title"
        ) : (
          "Edited by hand"
        )}
      </p>

      {name ? <input type="hidden" name={name} value={slug} /> : null}
    </div>
  )
}

export default SlugInput
