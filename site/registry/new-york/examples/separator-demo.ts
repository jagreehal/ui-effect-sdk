// Register the element once, at your app's entry point: import "@ui-sdk/web/separator"
import { Separator } from "@/registry/new-york/ui/separator"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const SeparatorDemo = Html.component({
  name: "SeparatorDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("w-full max-w-sm text-sm").children(
      h.p.class("font-medium").children("Tide table"),
      h.p.class("text-muted-foreground mt-1").children(
        "High and low water for the north harbour."
      ),
      Separator(h, { class: "my-4", decorative: false }),
      h.div.class("flex h-10 items-center gap-4").children(
        [["High", "06:12"], ["Low", "12:27"], ["High", "18:41"]].flatMap(
          ([name = "", time = ""], index) => [
            index > 0 &&
            Separator(h, { orientation: "vertical" }).key(`line-${index}`),
            h.div.key(time).children(
              h.p.class("text-muted-foreground").children(name),
              h.p.class("tabular-nums").children(time)
            )
          ]
        )
      )
    )
})
