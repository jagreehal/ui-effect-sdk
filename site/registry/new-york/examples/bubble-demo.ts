import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions
} from "@/registry/new-york/ui/bubble"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const BubbleDemoMessage = UiSchema.TaggedEnum({ ToggledCheer: {} })

export const BubbleDemo = Html.component({
  name: "BubbleDemo",
  model: Schema.Struct({ cheered: Schema.Boolean }),
  message: BubbleDemoMessage
}).make({
  init: () => ({ cheered: true }),
  update: {
    ToggledCheer: ($) => $.evolve({ cheered: (cheered) => !cheered })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-7").children(
      Bubble(h, { align: "end" }).children(
        BubbleContent(h).children("Did the bread rise this time?")
      ),
      BubbleGroup(h).children(
        Bubble(h, { variant: "muted" }).children(
          BubbleContent(h).children("It did!")
        ),
        Bubble(h, { variant: "muted" }).children(
          BubbleContent(h).children(
            "Eighteen hours in the fridge, then a very hot oven. The crust sings when it cools."
          ),
          BubbleReactions(h, { class: "p-0" }).children(
            h.button
              .class(
                "focus-visible:ring-ring/50 aria-pressed:bg-sky-100 dark:aria-pressed:bg-sky-950 flex items-center gap-1 rounded-full px-2 py-0.5 outline-none focus-visible:ring-3"
              )
              .attrs({
                type: "button",
                "aria-pressed": model.cheered ? "true" : "false",
                "aria-label": `Cheer, ${model.cheered ? 3 : 2}`
              })
              .on("click", BubbleDemoMessage.ToggledCheer())
              .children(
                "🎉",
                h.span.class("text-xs tabular-nums").children(
                  model.cheered ? "3" : "2"
                )
              )
          )
        )
      ),
      Bubble(h, { variant: "tinted", align: "end" }).children(
        BubbleContent(h).children("Save me a slice.")
      ),
      Bubble(h, { variant: "outline" }).children(
        BubbleContent(h).children("One loaf, four people. No promises.")
      ),
      Bubble(h, { variant: "destructive", align: "end" }).children(
        BubbleContent(h).children("Not sent. Check your connection.")
      ),
      Bubble(h, { variant: "ghost" }).children(
        BubbleContent(h).children(
          "A ghost bubble has no frame and no width cap, so a long answer from an agent can use the whole column."
        )
      )
    )
})
