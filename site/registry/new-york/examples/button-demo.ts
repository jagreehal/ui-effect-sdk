import { Icon } from "@/registry/new-york/lib/icon"
import {
  ArrowUpIcon,
  Loader2Icon,
  Trash2Icon
} from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const variants = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link"
] as const

const ButtonDemoMessage = UiSchema.TaggedEnum({
  ClickedVariant: { variant: Schema.Literals(variants) },
  ClickedUpload: {},
  FinishedUpload: {},
  ClickedDelete: {}
})

const Upload = Command.make(
  "ButtonDemo/Upload",
  {},
  () =>
    Effect.sleep("1500 millis").pipe(
      Effect.as(ButtonDemoMessage.FinishedUpload())
    )
)

export const ButtonDemo = Html.component({
  name: "ButtonDemo",
  model: Schema.Struct({
    uploading: Schema.Boolean,
    files: Schema.Number,
    note: Schema.String
  }),
  message: ButtonDemoMessage
}).make({
  init: () => ({ uploading: false, files: 0, note: "Press any of them." }),
  update: {
    ClickedVariant: ($, { variant }) =>
      $.evolve({ note: () => `Pressed ${variant}.` }),
    // A second press while one is on its way sends nothing.
    ClickedUpload: ($) =>
      $.model.uploading
        ? $.evolve({ note: () => "Already uploading." })
        : $.evolve({ uploading: () => true, note: () => "Uploading." })
          .run(Upload.make()),
    FinishedUpload: ($) =>
      $.evolve({
        uploading: () => false,
        files: (files) => files + 1,
        note: () => `Uploaded file ${$.model.files + 1}.`
      }),
    ClickedDelete: ($) =>
      $.model.files === 0
        ? $.evolve({ note: () => "There's nothing to delete." })
        : $.evolve({
          files: (files) => files - 1,
          note: () => `Deleted file ${$.model.files}.`
        })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      h.div.class("flex flex-wrap items-center justify-center gap-2").children(
        ...variants.map((variant) =>
          Button(h, { variant })
            .on("click", ButtonDemoMessage.ClickedVariant({ variant }))
            .children(variant.charAt(0).toUpperCase() + variant.slice(1))
        )
      ),
      h.div.class("flex flex-wrap items-center justify-center gap-2").children(
        Button(h, { variant: "outline", size: "sm", class: "min-w-26" })
          .attr("aria-busy", model.uploading ? "true" : undefined)
          .on("click", ButtonDemoMessage.ClickedUpload())
          .children(
            model.uploading
              ? Icon(h, Loader2Icon, {
                class: "animate-spin motion-reduce:animate-none"
              })
              : Icon(h, ArrowUpIcon),
            model.uploading ? "Uploading" : "Upload"
          ),
        Button(h, { variant: "destructive", size: "icon-sm" })
          .attr("aria-label", "Delete the last file")
          .on("click", ButtonDemoMessage.ClickedDelete())
          .children(Icon(h, Trash2Icon)),
        Button(h, { variant: "outline", size: "sm" }).disabled(true).children(
          "Disabled"
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
