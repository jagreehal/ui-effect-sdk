// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/number-input" and import "@ui-sdk/web/field"
import {
  Field,
  FieldDescription,
  FieldLabel
} from "@/registry/new-york/ui/field"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement
} from "@/registry/new-york/ui/number-input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const STOCK = 6

const PRICE = 12

const Count = Schema.NullOr(Schema.Finite)

const NumberInputDemoMessage = UiSchema.TaggedEnum({
  ChangedCount: { count: Count }
})

export const NumberInputDemo = Html.component({
  name: "NumberInputDemo",
  model: Schema.Struct({ count: Count, note: Schema.String }),
  message: NumberInputDemoMessage
}).make({
  init: () => ({ count: 1, note: "" }),
  update: {
    // Asking for more than there is takes what's left.
    ChangedCount: ($, { count }) =>
      count !== null && count > STOCK
        ? $.evolve({
          count: () => STOCK,
          note: () => ` Only ${STOCK} left, so that's all of them.`
        })
        : $.evolve({ count: () => count, note: () => "" })
  },
  view: (h, model) =>
    Field(h, { class: "max-w-48" }).children(
      FieldLabel(h).children("Candles"),
      NumberInput(h).class("block").attr("min", "1").pipe(
        NumberInput.value(
          model.count,
          (count) => NumberInputDemoMessage.ChangedCount({ count })
        )
      ).children(
        NumberInputGroup(h).children(
          NumberInputDecrement(h),
          NumberInputControl(h),
          NumberInputIncrement(h)
        )
      ),
      FieldDescription(h).children(`€${PRICE} each`),
      h.output.class("text-sm").children(
        model.count === null
          ? "How many?"
          : `€${model.count * PRICE} in all.${model.note}`
      )
    )
})
