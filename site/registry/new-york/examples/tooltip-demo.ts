// Register the elements once, at your app's entry point: import "@ui-sdk/web/tooltip"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  BoldIcon,
  BookmarkIcon,
  ItalicIcon,
  UnderlineIcon
} from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import { Kbd } from "@/registry/new-york/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/registry/new-york/ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TooltipDemoMessage = UiSchema.TaggedEnum({
  ClickedSave: {}
})

const formats = [
  { side: "left", name: "Bold", keys: "⌘B", icon: BoldIcon },
  { side: "bottom", name: "Italic", keys: "⌘I", icon: ItalicIcon },
  { side: "right", name: "Underline", keys: "⌘U", icon: UnderlineIcon }
]

export const TooltipDemo = Html.component({
  name: "TooltipDemo",
  model: Schema.Struct({ saved: Schema.Boolean }),
  message: TooltipDemoMessage
}).make({
  init: () => ({ saved: false }),
  update: {
    ClickedSave: ($) => $.evolve({ saved: (saved) => !saved })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4").children(
      // The tooltip is this button's only name, so it follows the Model.
      Tooltip(h).key("save").attr("close-on-press", "false").children(
        TooltipTrigger(h)(
          Button(h, { variant: "outline", size: "icon" })
            .on("click", TooltipDemoMessage.ClickedSave())
            .children(
              Icon(h, BookmarkIcon, {
                class: model.saved ? "fill-current" : undefined
              })
            )
        ),
        TooltipContent(h).children(
          model.saved ? "Remove from reading list" : "Add to reading list"
        )
      ),
      h.div.class("flex gap-2").children(
        formats.map(({ icon, keys, name, side }) =>
          Tooltip(h).key(side).children(
            TooltipTrigger(h)(
              Button(h, { variant: "ghost", size: "icon" })
                .attr("aria-label", name)
                .children(Icon(h, icon))
            ),
            TooltipContent(h).attr("side", side).children(
              h.span.class("inline-flex items-center gap-2").children(
                name,
                Kbd(h).children(keys)
              )
            )
          )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(
        model.saved ? "On your reading list." : "Not on your reading list."
      )
    )
})
