import { Icon } from "@/registry/new-york/lib/icon"
import { RotateCcwIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { HelloEffect } from "@/registry/new-york/ui/hello-effect"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const HelloEffectDemoMessage = UiSchema.TaggedEnum({
  FinishedWriting: {},
  ClickedReplay: {}
})

export const HelloEffectDemo = Html.component({
  name: "HelloEffectDemo",
  model: Schema.Struct({
    pen: Schema.Literals(["writing", "done"]),
    run: Schema.Number
  }),
  message: HelloEffectDemoMessage
}).make({
  init: () => ({ pen: "writing" as const, run: 0 }),
  update: {
    FinishedWriting: ($) => $.evolve({ pen: () => "done" as const }),
    ClickedReplay: ($) =>
      $.evolve({ pen: () => "writing" as const, run: (run) => run + 1 })
  },
  view: (h, model) =>
    h.div.class("flex w-full flex-col items-center gap-6").children(
      HelloEffect(h, {
        class: "h-28",
        onFinish: HelloEffectDemoMessage.FinishedWriting()
      }).key(`run-${model.run}`),
      // Nobody can see it yet, so nobody can reach it either.
      h.div
        .class(
          cn(
            "flex flex-col items-center gap-3 transition-opacity duration-500 motion-reduce:transition-none",
            model.pen === "writing" && "opacity-0"
          )
        )
        .attr("inert", model.pen === "writing" ? "" : undefined)
        .children(
          h.p.class("text-muted-foreground text-sm").children(
            "Your notebook is ready."
          ),
          Button(h, { variant: "outline" })
            .on("click", HelloEffectDemoMessage.ClickedReplay())
            .children(Icon(h, RotateCcwIcon), "Write it again")
        )
    )
})
