// Register the elements once, at your app's entry point: import "@ui-sdk/web/tooltip"
import { Button } from "@/registry/new-york/ui/button"
import { Hint, HintContent, HintTrigger } from "@/registry/new-york/ui/hint"
import { Tooltip } from "@/registry/new-york/ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const statuses = {
  untitled: "Draft: no title yet",
  titled: "Draft: Notes from the pier",
  published: "Published."
}

const HintDemoMessage = UiSchema.TaggedEnum({
  ToggledHint: { open: Schema.Boolean },
  ClickedPublish: {},
  ClickedAddTitle: {}
})

export const HintDemo = Html.component({
  name: "HintDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    status: Schema.Literals(["untitled", "titled", "published"])
  }),
  message: HintDemoMessage
}).make({
  init: () => ({ open: false, status: "untitled" }),
  update: {
    ToggledHint: ($, { open }) => $.evolve({ open: () => open }),
    // Refused without a title: the hint opens to say why.
    ClickedPublish: ($) =>
      $.model.status === "untitled"
        ? $.evolve({ open: () => true })
        : $.evolve({ open: () => false, status: () => "published" }),
    ClickedAddTitle: ($) =>
      $.model.status === "untitled"
        ? $.evolve({ status: () => "titled" })
        : $.model
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      h.div.class("flex flex-wrap justify-center gap-2").children(
        Hint(h).key("title").children(
          HintTrigger(h)(
            Button(h, { variant: "outline" })
              .on("click", HintDemoMessage.ClickedAddTitle())
              .children("Add a title")
          ),
          HintContent(h, {
            class: "w-60",
            text:
              "Readers see the title first, in their feed and in search. Keep it under ten words."
          }).attr("side", "bottom")
        ),
        Hint(h).key("publish").attr("close-on-press", "false").pipe(
          Tooltip.open(
            model.open,
            (open) => HintDemoMessage.ToggledHint({ open })
          )
        ).children(
          HintTrigger(h)(
            Button(h).on("click", HintDemoMessage.ClickedPublish()).children(
              "Publish"
            )
          ),
          HintContent(h, {
            text: model.status === "untitled"
              ? "It needs a title first."
              : "Everyone can read it."
          })
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(
        statuses[model.status]
      )
    )
})
