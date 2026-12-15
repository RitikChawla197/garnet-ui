# Garnet UI — Agent Instructions

Before creating or editing any UI component in `site/components/ui/`, read:

- `design/COMPONENT_DESIGN_SYSTEM.md` — visual surface layering, specular highlights, squircle geometry, blur-to-focus motion presets, accessibility, and CSS token rules.
- `design/ANIMATION_SYSTEM.md` — page-level and component-level animation choreography (blur-rise staggers, peer-push CTAs, navbar scroll compaction, icon morphs, odometer/check choreographies).

## Workflow Summary
1. Author self-contained `.tsx` + `.css` files in `site/components/ui/` using unique `--<prefix>-*` CSS custom properties and `motion/react` (`useReducedMotion()` required).
2. Add the `--accent` bridge and `html.light :is(.hstage,.canvas__stage,.comp__demo)` overrides in `site/app/globals.css`.
3. Register entries and interactive demos in `site/content/catalogue.ts` and `site/content/demos.tsx` (compact enough to fit inside `276px` `.card__stage`).
4. Sync `registry.json`, `public/r/*.json`, and `site/public/r/*.json`.
5. Verify with `tsc -p site/tsconfig.json --noEmit` and live browser testing in dark and light mode.
