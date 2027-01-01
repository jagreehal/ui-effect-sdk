import { Button } from "@/registry/new-york/ui/button"
import { Kbd, KbdGroup } from "@/registry/new-york/ui/kbd"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const KbdDemo = Html.component({
  name: "KbdDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-center gap-4 text-sm").children(
      KbdGroup(h).children(
        ["⌘", "⇧", "⌥", "⌃"].map((key) => Kbd(h).key(key).children(key))
      ),
      KbdGroup(h).children(
        Kbd(h).children("Ctrl"),
        h.span.children("+"),
        Kbd(h).children("K")
      ),
      h.p.class("text-muted-foreground").children(
        "Press ",
        Kbd(h).children("Esc"),
        " to leave full screen."
      ),
      Button(h, { variant: "outline", class: "pe-1.5" }).children(
        "Send",
        Kbd(h).children("⏎")
      )
    )
})
