# Parcel — Checkout Flow

Four screens — cart, delivery, payment, confirmation — composed entirely
from catalogue components. No bespoke form markup; the only thing this
template adds is the state that ties them together.

## Why this one exists

Checkout is the flow every UI library charges for and almost none ships
whole. What you normally buy is a styled card field; the cart maths,
the promo state machine, the country-aware address and the gating between
screens are left to you. Those are the parts that take the week.

## One state, four screens

Everything derives from a single cart array plus four scalars (promo,
shipping method, address, card validity). Nothing is duplicated between
screens, so there is no synchronisation to get wrong:

- a quantity change rewrites `subtotal`, which rewrites the discount
  (a percentage of it), the tax (charged on the discounted goods plus
  carriage) and the total — in that order, every render
- a **shipping** promo waives carriage on *every* speed rather than
  forcing the cheapest one, so the saving does not quietly disappear when
  someone upgrades to overnight
- the summary rail is the same `order-summary` instance on all three
  pre-purchase screens; its footnote is the only thing that changes

## Gating, and why it only moves backwards

`Continue` is disabled until the current screen is genuinely complete —
address completeness is country-sensitive, since a region is required in
the US, Canada, India and Australia but meaningless in France.

The step rail lets you jump **back** to a finished screen but never
forward. Skipping ahead would land on a screen whose Continue button
cannot be pressed, which reads as a broken page rather than a guard.

## The order reference is generated on click

`Math.random()` during render differs between the server pass and the
client one, which is a hydration mismatch. The reference is therefore
minted inside the place-order handler, where only the client ever runs.

## Payment scope

`payment-card-input` formats and validates locally and transmits nothing.
That is deliberate and carried over into this template: the moment a raw
card number reaches your own server you are inside PCI DSS scope. For
live payments, swap the field for a processor's hosted fields (Stripe
Elements, Adyen, Braintree) so the number never touches your origin. The
rest of this flow is unaffected by that swap.

## Narrow screens

Below 900px the summary moves **above** the form rather than below it —
it is the thing being agreed to, so it should not be something you scroll
past the payment fields to check. Below 620px the step rail drops its
labels to numbered dots and the cart line reflows its price under the
title.
