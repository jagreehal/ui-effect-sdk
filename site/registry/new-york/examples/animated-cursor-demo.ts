import { Icon } from "@/registry/new-york/lib/icon"
import { HeartIcon } from "@/registry/new-york/lib/icons"
import {
  AnimatedCursor,
  Cursor,
  CursorFollow
} from "@/registry/new-york/ui/animated-cursor"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const AnimatedCursorDemoMessage = UiSchema.TaggedEnum({ ToggledSaved: {} })

export const AnimatedCursorDemo = Html.component({
  name: "AnimatedCursorDemo",
  model: Schema.Struct({ saved: Schema.Boolean }),
  message: AnimatedCursorDemoMessage
}).make({
  init: () => ({ saved: false }),
  update: {
    ToggledSaved: ($) => $.evolve({ saved: (saved) => !saved })
  },
  view: (h, model) =>
    AnimatedCursor(h, {
      class:
        "bg-card flex h-80 w-full max-w-md flex-col items-center justify-center gap-3 rounded-xl border p-6 text-center"
    }).children(
      h.p.class("text-xl font-semibold tracking-tight").children(
        "Night ferries"
      ),
      h.p.class("text-muted-foreground max-w-60 text-sm").children(
        "Move the pointer in here. The dot grows over anything you can press."
      ),
      Button(h, { variant: "outline", class: "min-w-37" })
        .attr("aria-pressed", model.saved ? "true" : "false")
        .on("click", AnimatedCursorDemoMessage.ToggledSaved())
        .children(
          Icon(h, HeartIcon, {
            class: model.saved ? "fill-current" : undefined
          }),
          model.saved ? "Saved" : "Save this series"
        ),
      Cursor(h),
      CursorFollow(h).children(model.saved ? "In your list" : "Take a look")
    )
})
