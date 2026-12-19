# MeetingIQ — Sales AI Beta

Recreation of the shadcn Pro template **MeetingIQ**
(https://www.shadcn.io/demos/meeting-iq).

## Third in a row with nothing new

Prodexa, Studio IX, and now this. Everything the source needed was already in
the catalogue:

| Source element | Component |
|---|---|
| Floating pill nav with heavy rounded ends | `pill-navbar` |
| Inline email capture in the fold | `waitlist-envelope` |
| Sync → Gather → Brief, auto-advancing | `step-story-player` |
| Why Choose Us grid | `feature-outcome-cards` |
| Sales team quotes | `testimonial-wall` |
| Got A Question? | `faq-accordion` |

`pill-navbar` has no light override of its own, but it reads page-level
tokens (`--fg`, `--muted`, `--line`), so setting those on the template root is
enough — the same trick Zel uses. Worth knowing which components take that
route rather than their own `[data-theme]` block.

## The one structural idea

Of the fourteen Pro templates this is the only one that puts the **signup in
the fold** rather than at the bottom of the page. For a beta with nothing to
demo yet that is the right call: there is no product tour to earn the email,
so asking immediately is more honest than asking after eight sections of
claims.

So `waitlist-envelope` sits directly under the headline, with the free-while-
in-beta note under it, and the page's closing CTA repeats the ask rather than
introducing it.

## Type

The source sets its headline at **96px, weight 400** — big and light, not big
and heavy, which is what gives the page its calm. Held here at
`clamp(32px, 6.6vw, 84px)` / weight 400 / -0.04em. Section headings follow at
weight 450.

Eyebrows use `#1d7fc4` rather than the `#49adff` accent: the accent is a pale
sky blue and unreadable at 10px on a near-white ground. Same adjustment
Lightbox needed for its lime.

## Composition

`pill-navbar` · `letter-roll-button` ×2 · `waitlist-envelope` ·
`number-ticker` ×3 · `step-story-player` · `feature-outcome-cards` ·
`testimonial-wall` · `faq-accordion` · `cta-banner` · `footer-blocks`

## Copy

Structure recreated; all quotes, figures and answers invented.
