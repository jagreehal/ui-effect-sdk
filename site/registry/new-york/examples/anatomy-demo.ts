import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon } from "@/registry/new-york/lib/icons"
import type { AnatomyPart } from "@/registry/new-york/ui/anatomy"
import { Anatomy } from "@/registry/new-york/ui/anatomy"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const parts: ReadonlyArray<AnatomyPart & { readonly detail: string }> = [
  {
    name: "root",
    side: "top",
    detail: "Holds the state and lays out everything else."
  },
  {
    name: "control",
    side: "start",
    detail: "The box people press. It takes the focus ring."
  },
  {
    name: "indicator",
    side: "bottom",
    detail: "The tick, drawn only while the box is checked."
  },
  {
    name: "label",
    side: "end",
    detail: "Names the control, and presses it when clicked."
  }
]

const AnatomyDemoMessage = UiSchema.TaggedEnum({
  ChosePart: { name: Schema.String }
})

export const AnatomyDemo = Html.component({
  name: "AnatomyDemo",
  model: Schema.Struct({ active: Schema.NullOr(Schema.String) }),
  message: AnatomyDemoMessage
}).make({
  init: () => ({ active: null }),
  update: {
    // Choosing the part that is picked out puts it back.
    ChosePart: ($, { name }) =>
      $.evolve({ active: (active) => active === name ? null : name })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xl flex-col items-center gap-4").children(
      Anatomy(
        h,
        {
          title: "Checkbox anatomy",
          description:
            "A root holds a control and its label. The control holds an indicator.",
          parts,
          active: model.active ?? undefined
        },
        h.div
          .class(
            "bg-card flex items-center gap-3 rounded-lg p-3 sm:gap-4 sm:p-5"
          )
          .attr("data-anatomy-part", "root")
          .children(
            h.span
              .class(
                "bg-primary text-primary-foreground grid size-8 shrink-0 place-items-center rounded-md"
              )
              .attr("data-anatomy-part", "control")
              .children(
                h.span.class("rounded-xs [&_svg]:size-4").attr(
                  "data-anatomy-part",
                  "indicator"
                ).children(Icon(h, CheckIcon))
              ),
            h.span
              .class("font-medium whitespace-nowrap")
              .attr("data-anatomy-part", "label")
              .children("Remind me")
          )
      ),
      h.div
        .class("flex flex-wrap justify-center gap-2")
        .attrs({ role: "group", "aria-label": "Parts" })
        .children(
          ...parts.map(({ name }) =>
            Button(h, {
              variant: "outline",
              size: "sm",
              class:
                "aria-pressed:bg-muted dark:aria-pressed:bg-input font-mono"
            })
              .key(name)
              .attr("aria-pressed", model.active === name ? "true" : "false")
              .on("click", AnatomyDemoMessage.ChosePart({ name }))
              .children(name)
          )
        ),
      h.output.class("text-muted-foreground min-h-10 text-center text-sm")
        .children(
          parts.find(({ name }) => name === model.active)?.detail
            ?? "Choose a part to see what it does."
        )
    )
})
