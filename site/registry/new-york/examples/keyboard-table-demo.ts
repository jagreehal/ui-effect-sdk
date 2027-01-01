import {
  KeyboardTable,
  KeyboardTableItem
} from "@/registry/new-york/ui/keyboard-table"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const KeyboardTableDemo = Html.component({
  name: "KeyboardTableDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-lg flex-col gap-6").children(
      KeyboardTable(h, { label: "Photo viewer" }).children(
        KeyboardTableItem(h, { keys: ["Space"] }).children(
          "Starts or stops the slideshow."
        ),
        KeyboardTableItem(h, { keys: ["→"] }).children("Shows the next photo."),
        KeyboardTableItem(h, { keys: ["Shift", "→"] }).children(
          "Skips to the next album."
        ),
        KeyboardTableItem(h, { keys: ["Ctrl", "+"] }).children("Zooms in.")
      ),
      KeyboardTable(h, { label: "Marking photos", size: "compact" }).children(
        KeyboardTableItem(h, { keys: ["F"], plain: true }).children(
          "Adds the photo to your favourites."
        ),
        KeyboardTableItem(h, { keys: ["Ctrl", "D"], plain: true }).children(
          "Makes a copy."
        )
      )
    )
})
