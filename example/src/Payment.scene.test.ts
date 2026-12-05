import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { Select } from "ui-effect-sdk/select"
import { Slider } from "ui-effect-sdk/slider"
import { Switch } from "ui-effect-sdk/switch"
import { Payment } from "./Payment.ts"

const currency = Locator.tag("ui-select")
const usd = Locator.tag("ui-switch")
const amount = Locator.tag("ui-slider")

describe("Payment", () => {
  it.effect("refuses USD until it's allowed, whoever asks", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(Payment, {})

      scene.fireElement(Select, currency, "valuechange", {
        value: "USD",
        reason: "item-press",
        source: "agent"
      })
      assert.strictEqual(scene.get(currency).props?.value, "GBP")

      scene.fireElement(Switch, usd, "checkedchange", {
        value: true,
        reason: "press",
        source: "mouse"
      })
      scene.fireElement(Select, currency, "valuechange", {
        value: "USD",
        reason: "item-press",
        source: "agent"
      })
      assert.strictEqual(scene.get(currency).props?.value, "USD")

      scene.fireElement(Switch, usd, "checkedchange", {
        value: false,
        reason: "press",
        source: "keyboard"
      })
      assert.strictEqual(scene.get(usd).props?.checked, false)
      assert.strictEqual(scene.get(currency).props?.value, "GBP")
    }))

  it.effect("writes the clamped amount back, not the requested one", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(Payment, {})

      scene.fireElement(Slider, amount, "valuechange", {
        value: 9000,
        reason: "keyboard",
        source: "agent"
      })
      assert.strictEqual(scene.get(amount).props?.value, 5000)
    }))
})
