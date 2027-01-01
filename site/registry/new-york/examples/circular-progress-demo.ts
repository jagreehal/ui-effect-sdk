// Register the elements once, at your app's entry point: import "@ui-sdk/web/progress"
import { Icon } from "@/registry/new-york/lib/icon"
import { MinusIcon, PlusIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  CircularProgress,
  CircularProgressLabel,
  CircularProgressValue
} from "@/registry/new-york/ui/circular-progress"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const GOAL = 8

const CircularProgressDemoMessage = UiSchema.TaggedEnum({
  ClickedMore: {},
  ClickedLess: {}
})

export const CircularProgressDemo = Html.component({
  name: "CircularProgressDemo",
  model: Schema.Struct({ glasses: Schema.Number }),
  message: CircularProgressDemoMessage
}).make({
  init: () => ({ glasses: 6 }),
  update: {
    // Kept between nothing and the goal.
    ClickedMore: ($) =>
      $.evolve({ glasses: (glasses) => Math.min(glasses + 1, GOAL) }),
    ClickedLess: ($) =>
      $.evolve({ glasses: (glasses) => Math.max(glasses - 1, 0) })
  },
  view: (h, { glasses }) =>
    h.div.class("flex flex-col items-center gap-8").children(
      h.div.class("flex items-center gap-4").children(
        Button(h, { variant: "outline", size: "icon" })
          .attrs({
            "aria-label": "One glass less",
            "aria-disabled": glasses === 0 ? "true" : undefined
          })
          .on("click", CircularProgressDemoMessage.ClickedLess())
          .children(Icon(h, MinusIcon)),
        CircularProgress(h, {
          value: glasses,
          max: GOAL,
          size: 96,
          thickness: 8
        }).children(
          CircularProgressValue(h, { class: "text-base" }),
          CircularProgressLabel(h).children("Water today")
        ),
        Button(h, { variant: "outline", size: "icon" })
          .attrs({
            "aria-label": "One glass more",
            "aria-disabled": glasses === GOAL ? "true" : undefined
          })
          .on("click", CircularProgressDemoMessage.ClickedMore())
          .children(Icon(h, PlusIcon))
      ),
      h.output.class("text-muted-foreground text-sm").children(
        glasses === GOAL
          ? `All ${GOAL} glasses. That's the goal.`
          : `${glasses} of ${GOAL} glasses.`
      ),
      h.div.class("flex items-center gap-5").children(
        CircularProgress(h, { value: 25, size: 24, thickness: 3 })
          .attr("aria-label", "Battery"),
        CircularProgress(h, { value: 60, size: 32 })
          .attr("aria-label", "Storage"),
        CircularProgress(h, { value: null, size: 40 })
          .attr("aria-label", "Syncing")
      )
    )
})
