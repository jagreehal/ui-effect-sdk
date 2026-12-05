import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem
} from "ui-effect-sdk/segmented-control"

export const entries = ["segmented-control", "field"]

const views = [
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" },
  { value: "board", label: "Board" }
]

const Message = UiSchema.TaggedEnum({
  ChoseView: { view: Schema.NullOr(Schema.String), source: Schema.String }
})

export const Demo = Html.component({
  name: "SegmentedControlDemo",
  model: Schema.Struct({
    view: Schema.NullOr(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ view: "list", source: "none yet" }),
  update: {
    ChoseView: ($, { view, source }) =>
      $.evolve({ view: () => view, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("View"),
        SegmentedControl(h)
          .pipe(
            SegmentedControl.value(
              model.view,
              (view, { source }) => Message.ChoseView({ view, source })
            )
          )
          .children(
            SegmentedControlIndicator(h),
            ...views.map((view) =>
              SegmentedControlItem(h).attr("value", view.value).children(
                view.label
              )
            )
          )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.view ?? "none"}, last change from ${model.source}`
      )
    )
})
