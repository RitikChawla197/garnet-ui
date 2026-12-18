# Pulse Changelog & Release Hub (`pulse-changelog-hub`)

- **Reference shape:** Linear's and Raycast's public changelogs. No shadcn.io Pro equivalent.
- **Visual System:** Green-black — `#090c0a` canvas, `#0f1411` / `#141a16` surfaces, `rgba(234, 242, 236, 0.1)` hairlines, `#eaf2ec` ink, **`#22c55e`** shipped-green accent. `--accent` is re-scoped on the root. Change kinds carry their own five colours from the component, independent of the theme.
- **Category:** Product Releases & Roadmap
- **Status:** Production Ready. Source of truth is `site/components/templates/pulse-changelog-hub.{tsx,css}`; published to the registry as `pulse-changelog-hub`.
- **Typography:** H1 `clamp(32px, 5.4vw, 60px)` at weight 400 and `-0.042em`. The reading column is capped at 760px because this is a page to read, not a dashboard; the roadmap deliberately breaks out of it to 1120px.

## Composed Garnet Component Architecture

1. **Nav and hero (`PillNavbar` + `AnnouncementPill` + `NumberTicker`):** the latest version in the pill, three release statistics on a hairline rule.
2. **Page tracker (`BranchTracker`):** fixed to the right edge, vertically centred, tracking seven anchors with the three release versions nested one level under Releases. Hidden below 1280px, where there is no room beside the column.
3. **Release feed (`InteractiveChangelogFeed`):** four releases on a timeline rail whose nodes are tinted by semver tag, each opening in place. Filtering to `removed` collapses the feed from four releases to one, because only 4.0.0 removed anything — the filter hides whole releases rather than leaving empty shells.
4. **Roadmap (`ArchitecturalRoadmapBoard`):** eight items across Exploring, Planned, Building and Shipped. Shipped items keep their votes, which is the honest choice: hiding them makes a roadmap look like it only ever grows.
5. **Milestones (`MilestoneBeamTimeline`):** the four versions being worked toward.
6. **FAQ (`FaqAccordion`) and footer (`FooterBlocks`):** five questions about how releases and voting actually work, over a footer at the wider measure.

## Motion

Section content reveals on `opacity`, `translateY(16px)` and `blur(6px)` once per element. The changelog opens on a height spring; the roadmap re-sorts by layout animation. All of it is gated behind `useReducedMotion`.

## Components built for this template

Both of Pulse's blocking components were written here and published as ordinary catalogue items:

- **`interactive-changelog-feed`** — the filter row is built from the change kinds actually present in the data, so it never offers a chip that would empty the list, and filtering removes whole releases that have nothing left. Several releases can be open at once, because comparing two is the common case.
- **`architectural-roadmap-board`** — voting re-sorts the column immediately and the cards travel by layout animation, so the vote has a visible consequence rather than just a number change. The count is keyed by its value and slides in from the direction the vote went. Like the notification inbox, it works with either parent-owned or component-owned vote state, reconciling its optimistic count against the incoming `votes` prop.
