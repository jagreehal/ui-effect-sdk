import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue
} from "ui-effect-sdk/progress"

export const entries = ["progress"]

const TOTAL = 5

const Message = UiSchema.TaggedEnum({
  UploadedPhoto: {},
  ResetUploads: {}
})

export const Demo = Html.component({
  name: "ProgressDemo",
  model: Schema.Struct({ uploaded: Schema.Number }),
  message: Message
}).make({
  init: () => ({ uploaded: 2 }),
  update: {
    UploadedPhoto: ($) =>
      $.evolve({ uploaded: (uploaded) => Math.min(uploaded + 1, TOTAL) }),
    ResetUploads: ($) => $.evolve({ uploaded: () => 0 })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-80 max-w-full").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .attr("aria-disabled", model.uploaded >= TOTAL ? "true" : "false")
          .on("click", Message.UploadedPhoto())
          .children("Upload next"),
        h.button
          .attr("type", "button")
          .on("click", Message.ResetUploads())
          .children("Reset")
      ),
      Progress(h)
        .attr("value", String((model.uploaded / TOTAL) * 100))
        .children(
          ProgressLabel(h)("Uploading photos"),
          ProgressValue(h),
          ProgressTrack(h)(ProgressIndicator(h))
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.uploaded} of ${TOTAL} photos uploaded`
      )
    )
})
