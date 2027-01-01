// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/textarea" and import "@ui-sdk/web/field"
import { Button } from "@/registry/new-york/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel
} from "@/registry/new-york/ui/field"
import { Textarea, TextareaControl } from "@/registry/new-york/ui/textarea"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LEAST = 10

const TextareaDemoMessage = UiSchema.TaggedEnum({
  TypedReport: { report: Schema.String },
  ClickedSend: {}
})

export const TextareaDemo = Html.component({
  name: "TextareaDemo",
  model: Schema.Struct({
    report: Schema.String,
    state: Schema.Literals(["writing", "refused", "sent"])
  }),
  message: TextareaDemoMessage
}).make({
  init: () => ({ report: "", state: "writing" }),
  update: {
    TypedReport: ($, { report }) =>
      $.evolve({ report: () => report, state: () => "writing" }),
    // Refused: too short to act on, so the text stays for more.
    ClickedSend: ($) =>
      $.model.report.trim().length < LEAST
        ? $.evolve({ state: () => "refused" })
        : $.evolve({ report: () => "", state: () => "sent" })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xs flex-col gap-3").children(
      Field(h).attr("invalid", model.state === "refused" ? "" : undefined)
        .children(
          FieldLabel(h).children("What went wrong?"),
          Textarea.text(h, {
            input: TextareaControl(h).attr(
              "placeholder",
              "The map stopped loading when…"
            ),
            value: model.report,
            onChange: (report) => TextareaDemoMessage.TypedReport({ report })
          }),
          model.state !== "refused"
            && FieldDescription(h).children("It grows as you write."),
          FieldError(h).children(
            `Say a little more: at least ${LEAST} characters.`
          )
        ),
      Button(h).on("click", TextareaDemoMessage.ClickedSend()).children(
        "Send report"
      ),
      h.output.class("text-muted-foreground text-sm").children(
        model.state === "sent"
          ? "Sent. Thank you."
          : `${model.report.length} characters.`
      )
    )
})
