import { Icon } from "@/registry/new-york/lib/icon"
import { ImageIcon, MessageCircleIcon } from "@/registry/new-york/lib/icons"
import { FlashlightIcon } from "@/registry/new-york/lib/more-icons"
import { Iphone, IphoneScreen } from "@/registry/new-york/ui/iphone"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const IphoneDemo = Html.component({
  name: "IphoneDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Iphone(h).children(
      IphoneScreen(h, {
        class:
          "flex flex-col items-center bg-[radial-gradient(120%_60%_at_80%_10%,#fb923c,transparent),radial-gradient(120%_70%_at_10%_55%,#db2777,transparent),linear-gradient(#4c1d95,#0f172a)] px-4 pt-20 pb-6 text-white"
      }).children(
        h.p.class("text-sm font-medium").children("Friday 12 June"),
        h.p.class("text-6xl leading-tight font-semibold tabular-nums").children(
          "9:32"
        ),
        h.div
          .class(
            "mt-auto flex w-full items-center gap-3 rounded-2xl bg-black/45 p-3 text-xs backdrop-blur-sm"
          )
          .children(
            h.span
              .class(
                "grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-700 [&_svg]:size-4"
              )
              .children(Icon(h, MessageCircleIcon)),
            h.div.class("min-w-0").children(
              h.p.class("font-semibold").children("Imani"),
              h.p.children("The boat is ready. See you at ten?")
            )
          ),
        h.div
          .class(
            "mt-6 flex w-full justify-between px-3 *:grid *:size-10 *:place-items-center *:rounded-full *:bg-black/45 [&_svg]:size-4"
          )
          .children(
            h.span.children(Icon(h, FlashlightIcon)),
            h.span.children(Icon(h, ImageIcon))
          )
      )
    )
})
