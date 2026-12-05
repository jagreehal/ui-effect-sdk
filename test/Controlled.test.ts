import { assert, describe, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlScene } from "effect/ui/html/testing"
import { Locator } from "effect/ui/testing"
import { Select } from "../src/generated/select.ts"
import { Slider } from "../src/generated/slider.ts"
import { Switch } from "../src/generated/switch.ts"

const Letter = Schema.Literals(["a", "b"])

const Model = Schema.Struct({
  on: Schema.Boolean,
  letter: Letter,
  level: Schema.Number
})

const Message = UiSchema.TaggedEnum({
  Toggled: { on: Schema.Boolean },
  Picked: { letter: Letter },
  Levelled: { level: Schema.Number }
})

const Form = Html.component({ name: "Form", model: Model, message: Message })
  .make({
    init: () => ({ on: false, letter: "a" as const, level: 0 }),
    update: {
      Toggled: ($, { on }) => $.evolve({ on: () => on }),
      Picked: ($, { letter }) => $.evolve({ letter: () => letter }),
      Levelled: ($, { level }) => $.evolve({ level: () => level })
    },
    view: (h, model) =>
      h.div.children(
        // The agent may not turn it on: no message, so the Model stays.
        Switch(h).pipe(
          Switch.checked(
            model.on,
            (
              on,
              { source }
            ) => (source === "agent" ? undefined : Message.Toggled({ on }))
          )
        ),
        Select(h).pipe(
          Select.value(
            Letter,
            model.letter,
            (letter) => Message.Picked({ letter })
          )
        ),
        Slider(h).pipe(
          Slider.value.as(
            Schema.Number,
            model.level,
            (level) => Message.Levelled({ level })
          )
        )
      )
  })

const toggle = Locator.tag("ui-switch")
const select = Locator.tag("ui-select")
const slider = Locator.tag("ui-slider")

describe("controlled", () => {
  it.effect("writes the property and sends the change as a message", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(Form, {})

      assert.strictEqual(scene.get(toggle).props?.checked, false)
      scene.fireElement(Switch, toggle, "checkedchange", {
        value: true,
        reason: "press",
        source: "mouse"
      })
      assert.strictEqual(scene.get(toggle).props?.checked, true)
    }))

  it.effect("keeps the Model's value when the handler sends no message", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(Form, {})

      scene.fireElement(Switch, toggle, "checkedchange", {
        value: true,
        reason: "imperative",
        source: "agent"
      }).expectIgnored()
      assert.strictEqual(scene.get(toggle).props?.checked, false)
    }))

  it.effect("narrows a typed value with .as", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(Form, {})

      scene.fireElement(Slider, slider, "valuechange", {
        value: 40,
        reason: "keyboard",
        source: "keyboard"
      })
      assert.strictEqual(scene.get(slider).props?.value, 40)
      scene.fireElement(Slider, slider, "valuechange", {
        value: [10, 20],
        reason: "keyboard",
        source: "keyboard"
      }).expectIgnored()
      assert.strictEqual(scene.get(slider).props?.value, 40)
    }))
})

describe("decoded", () => {
  it.effect("sends a value its Schema accepts, and drops one it rejects", () =>
    Effect.gen(function*() {
      const scene = yield* HtmlScene.make(Form, {})

      scene.fireElement(Select, select, "valuechange", {
        value: "b",
        reason: "item-press",
        source: "mouse"
      })
      assert.strictEqual(scene.get(select).props?.value, "b")
      scene.fireElement(Select, select, "valuechange", {
        value: "zzz",
        reason: "item-press",
        source: "agent"
      }).expectIgnored()
      assert.strictEqual(scene.get(select).props?.value, "b")
    }))
})
