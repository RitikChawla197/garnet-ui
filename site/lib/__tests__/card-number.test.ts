import { test } from "node:test"
import assert from "node:assert/strict"
import { formatCardNumber, detectBrand, luhn, isPlausibleCard } from "../card-number.ts"

test("groups by brand, not uniformly", () => {
  assert.equal(formatCardNumber("4111111111111111"), "4111 1111 1111 1111")
  // Forcing Amex into 4-4-4-4 is the commonest card-field bug there is.
  assert.equal(formatCardNumber("378282246310005"), "3782 822463 10005")
})

test("groups a partial number as it is typed", () => {
  assert.equal(formatCardNumber("41111"), "4111 1")
})

test("specific brand rules win over general ones", () => {
  // Diners and Amex both begin with 3.
  assert.equal(detectBrand("3782"), "amex")
  assert.equal(detectBrand("3056"), "diners")
  assert.equal(detectBrand("2221"), "mastercard")
})

test("luhn catches a transposition", () => {
  assert.equal(luhn("4111 1111 1111 1111"), true)
  assert.equal(luhn("4111111111111112"), false)
})

test("plausibility checks length against the brand too", () => {
  assert.equal(isPlausibleCard("378282246310005"), true)
  // Right checksum, wrong length for the detected brand.
  assert.equal(isPlausibleCard("4111111111111111111"), false)
})
