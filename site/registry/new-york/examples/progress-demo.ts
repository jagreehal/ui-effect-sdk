// Register the elements once, at your app's entry point: import "@ui-sdk/web/progress"
import { Button } from "@/registry/new-york/ui/button"
import {
  Progress,
  ProgressLabel,
  ProgressTrack,
  ProgressValue
} from "@/registry/new-york/ui/progress"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TOTAL = 12

const ProgressDemoMessage = UiSchema.TaggedEnum({
  ClickedUpload: {},
  CountedFiles: {},
  UploadedFile: {}
})

// Stand in for a real folder and a real upload.
const CountFiles = Command.make(
  "CountFiles",
  {},
  () =>
    Effect.sleep("1500 millis").pipe(
      Effect.as(ProgressDemoMessage.CountedFiles())
    )
)

const UploadFile = Command.make(
  "UploadFile",
  {},
  () =>
    Effect.sleep("250 millis").pipe(
      Effect.as(ProgressDemoMessage.UploadedFile())
    )
)

const Upload = Schema.Literals(["idle", "counting", "uploading", "done"])

export const ProgressDemo = Html.component({
  name: "ProgressDemo",
  model: Schema.Struct({ upload: Upload, files: Schema.Number }),
  message: ProgressDemoMessage
}).make({
  init: () => ({ upload: "idle" as const, files: 8 }),
  update: {
    // Refused: one upload at a time.
    ClickedUpload: ($) =>
      $.model.upload === "counting" || $.model.upload === "uploading"
        ? $.model
        : $.evolve({ upload: () => "counting" as const, files: () => 0 })
          .run(CountFiles.make()),
    CountedFiles: ($) =>
      $.evolve({ upload: () => "uploading" as const }).run(UploadFile.make()),
    UploadedFile: ($) =>
      $.model.files + 1 >= TOTAL
        ? $.evolve({ upload: () => "done" as const, files: () => TOTAL })
        : $.evolve({ files: (files) => files + 1 }).run(UploadFile.make())
  },
  view: (h, model) => {
    const busy = model.upload === "counting" || model.upload === "uploading"

    const notes = {
      idle: `Paused at ${model.files} of ${TOTAL} photos.`,
      counting: "Counting the photos…",
      uploading: `${model.files} of ${TOTAL} photos are up.`,
      done: `All ${TOTAL} photos are up.`
    }

    return h.div.class("flex w-full max-w-sm flex-col gap-4").children(
      Progress(h, {
        value: model.upload === "counting"
          ? null
          : Math.round((model.files / TOTAL) * 100)
      }).children(
        ProgressLabel(h).children("Holiday photos"),
        ProgressValue(h),
        ProgressTrack(h)
      ),
      h.div.class("flex items-center justify-between gap-3").children(
        h.output.class("text-muted-foreground text-sm").children(
          notes[model.upload]
        ),
        Button(h, { variant: "outline", size: "sm" })
          .attr("aria-disabled", busy ? "true" : undefined)
          .on("click", ProgressDemoMessage.ClickedUpload())
          .children(model.upload === "done" ? "Upload again" : "Start over")
      )
    )
  }
})
