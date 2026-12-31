// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/popover" and import "@ui-sdk/web/input"
import { Button } from "@/registry/new-york/ui/button"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger
} from "@/registry/new-york/ui/popover"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const PopoverDemoMessage = UiSchema.TaggedEnum({
  ToggledPopover: { open: Schema.Boolean },
  TypedWidth: { draft: Schema.String },
  SubmittedWidth: {}
})

const MIN = 40

const MAX = 240

const parse = (draft: string) => {
  const width = Number(draft)

  return draft.trim() !== "" && width >= MIN && width <= MAX ? width : null
}

export const PopoverDemo = Html.component({
  name: "PopoverDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    width: Schema.Number,
    draft: Schema.String
  }),
  message: PopoverDemoMessage
}).make({
  init: () => ({ open: false, width: 120, draft: "120" }),
  update: {
    ToggledPopover: ($, { open }) =>
      $.evolve({ open: () => open, draft: () => String($.model.width) }),
    TypedWidth: ($, { draft }) => $.evolve({ draft: () => draft }),
    // Refused: a width outside the frame. The popover stays open and says so.
    SubmittedWidth: ($) => {
      const width = parse($.model.draft)

      return width === null
        ? $.model
        : $.evolve({ open: () => false, width: () => width })
    }
  },
  view: (h, model) => {
    const wrong = parse(model.draft) === null

    return h.div.class("flex flex-col items-center gap-4").children(
      h.div
        .class(
          "h-12 rounded-lg bg-linear-to-r from-sky-300 to-indigo-400 transition-[width] motion-reduce:transition-none"
        )
        .style({ width: `${model.width}px` })
        .attr("aria-hidden", "true"),
      Popover(h).pipe(
        Popover.open(
          model.open,
          (open) => PopoverDemoMessage.ToggledPopover({ open })
        )
      ).children(
        PopoverTrigger(h)(
          Button(h, { variant: "outline" }).children("Resize the bar")
        ),
        PopoverContent(h).children(
          h.div.class("grid gap-0.5").children(
            PopoverTitle(h).children("Bar width"),
            PopoverDescription(h).children(
              `Between ${MIN} and ${MAX} pixels.`
            )
          ),
          h.form
            .class("grid gap-2.5")
            .on("submit", PopoverDemoMessage.SubmittedWidth(), {
              preventDefault: true
            })
            .children(
              h.div.class("grid grid-cols-[auto_1fr] items-center gap-3")
                .children(
                  Label(h).attr("for", h.id("width")).children("Width"),
                  Input.text(h, {
                    input: InputControl(h).attrs({
                      id: h.id("width"),
                      inputmode: "numeric",
                      "aria-invalid": wrong ? "true" : undefined,
                      "aria-describedby": wrong ? h.id("error") : undefined
                    }),
                    value: model.draft,
                    onChange: (draft) =>
                      PopoverDemoMessage.TypedWidth({ draft })
                  })
                ),
              wrong &&
                h.p.class("text-destructive").attr("id", h.id("error"))
                  .children(`Enter a number from ${MIN} to ${MAX}.`),
              h.div.class("flex justify-end gap-2").children(
                PopoverClose(h)(
                  Button(h, { variant: "outline", size: "sm" }).children(
                    "Cancel"
                  )
                ),
                Button(h, { size: "sm" }).attr("type", "submit").children(
                  "Save"
                )
              )
            )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(
        `The bar is ${model.width} pixels wide.`
      )
    )
  }
})
