import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue
} from "ui-effect-sdk/meter"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["meter"]

const PLAN_GB = 250

const STEP_GB = 25

const Message = UiSchema.TaggedEnum({
  UploadedFiles: {},
  ClearedCache: {}
})

export const Demo = Html.component({
  name: "MeterDemo",
  model: Schema.Struct({ usedGb: Schema.Number }),
  message: Message
}).make({
  init: () => ({ usedGb: 120 }),
  update: {
    UploadedFiles: ($) =>
      $.evolve({ usedGb: (gb) => Math.min(gb + STEP_GB, PLAN_GB) }),
    ClearedCache: ($) => $.evolve({ usedGb: (gb) => Math.max(gb - STEP_GB, 0) })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Meter(h).attr("value", String(model.usedGb)).attr("max", String(PLAN_GB))
        .children(
          MeterLabel(h)("Storage used"),
          MeterValue(h),
          MeterTrack(h)(MeterIndicator(h))
        ),
      h.div.attr("data-slot", "row").children(
        h.button.attr("type", "button").on("click", Message.UploadedFiles())
          .children(`Upload ${STEP_GB} GB`),
        h.button.attr("type", "button").on("click", Message.ClearedCache())
          .children("Clear cache")
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.usedGb} GB of ${PLAN_GB} GB`
      )
    )
})
