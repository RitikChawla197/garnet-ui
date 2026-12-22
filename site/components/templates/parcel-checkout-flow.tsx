"use client"

import * as React from "react"
import "./parcel-checkout-flow.css"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { AddressForm, type AddressValue } from "@/components/ui/address-form"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { OrderSummary } from "@/components/ui/order-summary"
import { PaymentCardInput, type PaymentCardValue } from "@/components/ui/payment-card-input"
import { PromoCodeField } from "@/components/ui/promo-code-field"
import { QuantityStepper } from "@/components/ui/quantity-stepper"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

/* ------------------------------------------------------------------ data */

interface CartLine {
  id: string
  name: string
  meta: string
  unitPrice: number
  qty: number
  /** Stock cap, so the stepper has something real to clamp against. */
  stock: number
}

const INITIAL_CART: CartLine[] = [
  { id: "lamp", name: "Aperture Desk Lamp", meta: "Brass / warm white", unitPrice: 148, qty: 1, stock: 4 },
  { id: "sleeve", name: "Linen Cable Sleeve", meta: "1.2 m", unitPrice: 19, qty: 2, stock: 12 },
  { id: "tray", name: "Machined Catch Tray", meta: "Anodised graphite", unitPrice: 64, qty: 1, stock: 2 },
]

type ShipId = "standard" | "express" | "overnight"

const SHIPPING: { id: ShipId; label: string; detail: string; price: number }[] = [
  { id: "standard", label: "Standard", detail: "5–7 working days", price: 0 },
  { id: "express", label: "Express", detail: "2–3 working days", price: 12 },
  { id: "overnight", label: "Overnight", detail: "Next working day, ordered before 4pm", price: 28 },
]

/** A percent code discounts the goods; a shipping code waives carriage. */
const PROMOS: Record<string, { kind: "percent" | "shipping"; rate?: number; label: string }> = {
  GARNET20: { kind: "percent", rate: 0.2, label: "20% off" },
  SHIPFREE: { kind: "shipping", label: "Free shipping" },
}

const TAX_RATE = 0.0825
const STEPS = ["Cart", "Delivery", "Payment", "Confirmed"] as const

const EMPTY_ADDRESS: AddressValue = {
  name: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postal: "",
  country: "US",
}

/** Countries whose addresses are incomplete without a region. */
const REGION_REQUIRED = new Set(["US", "CA", "IN", "AU"])

function addressComplete(a: AddressValue) {
  const needsRegion = REGION_REQUIRED.has(a.country)
  return Boolean(
    a.name.trim() &&
      a.line1.trim() &&
      a.city.trim() &&
      a.postal.trim() &&
      (!needsRegion || a.region.trim()),
  )
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

/* ------------------------------------------------------------- the page */

export function ParcelCheckoutFlowTemplate() {
  const reduce = useReducedMotion()

  const [step, setStep] = React.useState(0)
  // Which way the screens travel. Set before the step changes so the exiting
  // screen leaves in the same direction the entering one arrives from.
  const [dir, setDir] = React.useState<1 | -1>(1)

  const [cart, setCart] = React.useState(INITIAL_CART)
  const [promo, setPromo] = React.useState<{ code: string; kind: "percent" | "shipping"; rate?: number; label: string } | null>(null)
  const [ship, setShip] = React.useState<ShipId>("standard")
  const [address, setAddress] = React.useState<AddressValue>(EMPTY_ADDRESS)
  const [billingSame, setBillingSame] = React.useState(true)
  const [billing, setBilling] = React.useState<AddressValue>(EMPTY_ADDRESS)
  const [card, setCard] = React.useState<PaymentCardValue | null>(null)
  const [placing, setPlacing] = React.useState(false)
  const [orderNo, setOrderNo] = React.useState<string | null>(null)

  const liveRef = React.useRef<HTMLDivElement>(null)

  /* ----------------------------------------------------------- derived */

  const lines = cart.map((l) => ({ id: l.id, name: l.name, meta: l.meta, qty: l.qty, unitPrice: l.unitPrice }))
  const subtotal = cart.reduce((n, l) => n + l.unitPrice * l.qty, 0)

  const shipRow = SHIPPING.find((s) => s.id === ship)!
  const shippingFree = promo?.kind === "shipping"
  const shippingProp: number | "free" = shippingFree ? "free" : shipRow.price

  const discount =
    promo?.kind === "percent" && promo.rate
      ? { label: promo.code, amount: subtotal * promo.rate }
      : undefined

  const canContinue =
    step === 0
      ? cart.length > 0
      : step === 1
        ? addressComplete(address)
        : step === 2
          ? Boolean(card?.valid) && (billingSame || addressComplete(billing))
          : false

  /* ------------------------------------------------------------ actions */

  function go(next: number) {
    setDir(next > step ? 1 : -1)
    setStep(next)
    // Each screen is a new context; returning focus to the top of the panel
    // is what a page navigation would have done.
    window.requestAnimationFrame(() => liveRef.current?.focus())
  }

  function setQty(id: string, qty: number) {
    setCart((c) => c.map((l) => (l.id === id ? { ...l, qty } : l)))
  }

  function removeLine(id: string) {
    setCart((c) => c.filter((l) => l.id !== id))
  }

  async function placeOrder() {
    setPlacing(true)
    await new Promise((r) => setTimeout(r, 900))
    // Generated here rather than during render: a random value in render
    // would differ between the server pass and the client one.
    setOrderNo(`PCL-${Math.floor(100000 + Math.random() * 899999)}`)
    setPlacing(false)
    go(3)
  }

  /* -------------------------------------------------------------- views */

  const slide = reduce
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: dir * 26 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: dir * -26 },
      }

  return (
    <div className="pc" data-theme="dark">
      <header className="pc__bar">
        <a className="pc__brand" href="#main">
          <span className="pc__mark" aria-hidden="true" />
          Parcel
        </a>
        <p className="pc__secure">
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" />
            <rect x="3" y="7" width="10" height="6.5" rx="1.6" />
          </svg>
          Secure checkout
        </p>
      </header>

      <nav className="pc__steps" aria-label="Checkout progress">
        <ol>
          {STEPS.map((name, i) => {
            const done = i < step
            const here = i === step
            return (
              <li key={name} className="pc__step" data-state={here ? "current" : done ? "done" : "todo"}>
                <button
                  type="button"
                  // Only backwards: skipping ahead past an incomplete screen
                  // would land on a Continue button that cannot be pressed.
                  disabled={!done || step === 3}
                  onClick={() => go(i)}
                  aria-current={here ? "step" : undefined}
                >
                  <span className="pc__step-dot" aria-hidden="true">
                    {done ? (
                      <svg viewBox="0 0 16 16">
                        <path d="M3.8 8.3 6.6 11 12 5.2" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className="pc__step-name">{name}</span>
                </button>
                {here ? (
                  <motion.span
                    className="pc__step-rail"
                    layoutId="pc-step-rail"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                  />
                ) : null}
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="pc__grid" data-done={step === 3 || undefined}>
        <main className="pc__main" id="main">
          <div className="pc__panel" ref={liveRef} tabIndex={-1} aria-labelledby="pc-screen-title">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.section
                key={step}
                {...slide}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {step === 0 ? (
                  <CartScreen
                    cart={cart}
                    onQty={setQty}
                    onRemove={removeLine}
                    promo={promo}
                    onPromo={setPromo}
                    subtotal={subtotal}
                  />
                ) : null}

                {step === 1 ? (
                  <DeliveryScreen
                    address={address}
                    onAddress={setAddress}
                    ship={ship}
                    onShip={setShip}
                    shippingFree={shippingFree}
                  />
                ) : null}

                {step === 2 ? (
                  <PaymentScreen
                    onCard={setCard}
                    billingSame={billingSame}
                    onBillingSame={setBillingSame}
                    billing={billing}
                    onBilling={setBilling}
                    address={address}
                  />
                ) : null}

                {step === 3 ? (
                  <DoneScreen orderNo={orderNo} address={address} ship={shipRow} />
                ) : null}
              </motion.section>
            </AnimatePresence>
          </div>

          {step < 3 ? (
            <div className="pc__actions">
              {step > 0 ? (
                <Button variant="ghost" onClick={() => go(step - 1)}>
                  Back
                </Button>
              ) : (
                <span />
              )}

              {step === 2 ? (
                <Button
                  onClick={placeOrder}
                  disabled={!canContinue}
                  loading={placing}
                  loadingLabel="Placing order"
                >
                  Pay {money.format(totalOf(subtotal, discount?.amount ?? 0, shippingFree ? 0 : shipRow.price))}
                </Button>
              ) : (
                <Button onClick={() => go(step + 1)} disabled={!canContinue}>
                  Continue
                </Button>
              )}
            </div>
          ) : null}
        </main>

        {step < 3 ? (
          <aside className="pc__rail" aria-label="Order summary">
            <OrderSummary
              lines={lines}
              currency="USD"
              discount={discount}
              shipping={shippingProp}
              taxRate={TAX_RATE}
              collapsible
              defaultOpen
              footnote={
                step === 0
                  ? "Shipping and tax are calculated at the next step."
                  : `Delivered by ${shipRow.label.toLowerCase()} — ${shipRow.detail.toLowerCase()}.`
              }
            />
          </aside>
        ) : null}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- screens */

function CartScreen({
  cart,
  onQty,
  onRemove,
  promo,
  onPromo,
  subtotal,
}: {
  cart: CartLine[]
  onQty: (id: string, qty: number) => void
  onRemove: (id: string) => void
  promo: { code: string; kind: "percent" | "shipping"; rate?: number; label: string } | null
  onPromo: (p: { code: string; kind: "percent" | "shipping"; rate?: number; label: string } | null) => void
  subtotal: number
}) {
  return (
    <>
      <h1 className="pc__title" id="pc-screen-title">
        Your cart
      </h1>

      {cart.length === 0 ? (
        <p className="pc__empty">Nothing here yet.</p>
      ) : (
        <ul className="pc__cart">
          {cart.map((l) => (
            <li key={l.id} className="pc__item">
              <span className="pc__thumb" aria-hidden="true" />

              <div className="pc__item-main">
                <h2>{l.name}</h2>
                <p>{l.meta}</p>
                <button type="button" className="pc__remove" onClick={() => onRemove(l.id)}>
                  Remove
                </button>
              </div>

              <QuantityStepper
                value={l.qty}
                onValueChange={(q) => onQty(l.id, q)}
                min={1}
                max={l.stock}
                size="sm"
                maxNotice={`Only ${l.stock} left.`}
                aria-label={`Quantity, ${l.name}`}
              />

              <span className="pc__price">{money.format(l.unitPrice * l.qty)}</span>
            </li>
          ))}
        </ul>
      )}

      <section className="pc__block">
        <h2 className="pc__block-title">Promo code</h2>
        <PromoCodeField
          defaultApplied={promo ? { code: promo.code, label: promo.label } : undefined}
          onRemove={() => onPromo(null)}
          onApply={async (code) => {
            await new Promise((r) => setTimeout(r, 650))
            const key = code.toUpperCase()
            const hit = PROMOS[key]
            if (!hit) return { ok: false, message: "That code isn't valid or has expired." }
            if (hit.kind === "percent" && subtotal <= 0) {
              return { ok: false, message: "Add something to the cart first." }
            }
            onPromo({ code: key, ...hit })
            return { ok: true, label: hit.label }
          }}
        />
        <p className="pc__hint">Try GARNET20 or SHIPFREE.</p>
      </section>
    </>
  )
}

function DeliveryScreen({
  address,
  onAddress,
  ship,
  onShip,
  shippingFree,
}: {
  address: AddressValue
  onAddress: (a: AddressValue) => void
  ship: ShipId
  onShip: (s: ShipId) => void
  shippingFree: boolean
}) {
  return (
    <>
      <h1 className="pc__title" id="pc-screen-title">
        Where is it going?
      </h1>

      <section className="pc__block">
        <AddressForm value={address} onChange={onAddress} section="shipping" />
      </section>

      <section className="pc__block">
        <h2 className="pc__block-title">Delivery speed</h2>
        <RadioGroup
          value={ship}
          onValueChange={(v) => onShip(v as ShipId)}
          variant="card"
          aria-label="Delivery speed"
        >
          {SHIPPING.map((s) => (
            <RadioGroupItem
              key={s.id}
              value={s.id}
              label={s.label}
              description={s.detail}
              meta={
                shippingFree || s.price === 0 ? (
                  <span className="pc__free">Free</span>
                ) : (
                  money.format(s.price)
                )
              }
            />
          ))}
        </RadioGroup>
        {shippingFree ? (
          <p className="pc__hint">Your promo covers carriage on every speed.</p>
        ) : null}
      </section>
    </>
  )
}

function PaymentScreen({
  onCard,
  billingSame,
  onBillingSame,
  billing,
  onBilling,
  address,
}: {
  onCard: (v: PaymentCardValue) => void
  billingSame: boolean
  onBillingSame: (b: boolean) => void
  billing: AddressValue
  onBilling: (a: AddressValue) => void
  address: AddressValue
}) {
  return (
    <>
      <h1 className="pc__title" id="pc-screen-title">
        Payment
      </h1>

      <section className="pc__block">
        <PaymentCardInput onChange={onCard} />
      </section>

      <section className="pc__block">
        <Checkbox
          checked={billingSame}
          onCheckedChange={onBillingSame}
          label="Billing address is the same as delivery"
          description={
            billingSame && address.line1
              ? `${address.line1}${address.city ? `, ${address.city}` : ""}`
              : undefined
          }
        />

        <AnimatePresence initial={false}>
          {!billingSame ? (
            <motion.div
              className="pc__billing"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="pc__block-title">Billing address</h2>
              <AddressForm value={billing} onChange={onBilling} section="billing" />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>
    </>
  )
}

function DoneScreen({
  orderNo,
  address,
  ship,
}: {
  orderNo: string | null
  address: AddressValue
  ship: { label: string; detail: string }
}) {
  return (
    <div className="pc__done">
      <motion.span
        className="pc__done-tick"
        aria-hidden="true"
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
      >
        <svg viewBox="0 0 24 24">
          <motion.path
            d="M6 12.6 10.2 16.8 18 8.4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, delay: 0.14, ease: "easeOut" }}
          />
        </svg>
      </motion.span>

      <h1 className="pc__title" id="pc-screen-title">
        Order confirmed
      </h1>
      <p className="pc__done-sub">
        {orderNo ? (
          <>
            Reference <strong>{orderNo}</strong>. A receipt is on its way.
          </>
        ) : (
          "A receipt is on its way."
        )}
      </p>

      <dl className="pc__receipt">
        <div>
          <dt>Delivering to</dt>
          <dd>
            {address.name || "—"}
            {address.line1 ? <><br />{address.line1}</> : null}
            {address.city ? <><br />{address.city} {address.postal}</> : null}
          </dd>
        </div>
        <div>
          <dt>Method</dt>
          <dd>
            {ship.label}
            <br />
            <span className="pc__muted">{ship.detail}</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}

function totalOf(subtotal: number, off: number, ship: number) {
  const taxed = subtotal - off + ship
  return taxed + taxed * TAX_RATE
}

export default ParcelCheckoutFlowTemplate
