import { Badge } from "@/registry/new-york/ui/badge"
import { buttonClass } from "@/registry/new-york/ui/button"
import {
  Safari,
  SafariScreen,
  SafariToolbar
} from "@/registry/new-york/ui/safari"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

const rooms = [
  { name: "Reading room", paint: "bg-linear-to-br from-amber-300 to-rose-500" },
  { name: "Workshop", paint: "bg-linear-to-br from-teal-300 to-sky-600" },
  { name: "Garden", paint: "bg-linear-to-br from-lime-300 to-emerald-600" }
]

export const SafariDemo = Html.component({
  name: "SafariDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Safari(h).children(
      SafariToolbar(h, { url: "saltmarsh-library.example" }),
      // The page is only a picture of one, so it is inert.
      SafariScreen(h, { class: "flex flex-col" }).attr("inert", "").children(
        h.div
          .class(
            "flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center @md/safari:gap-3"
          )
          .children(
            Badge(h, {
              variant: "secondary",
              class: "hidden @md/safari:inline-flex"
            }).children("Open until 21:00"),
            h.p
              .class(
                "text-lg font-semibold tracking-tight text-balance @md/safari:text-3xl"
              )
              .children("A quiet place by the water"),
            h.p
              .class(
                "text-muted-foreground hidden max-w-sm text-sm @md/safari:block"
              )
              .children("Forty thousand books, long tables and good light."),
            h.span.class(buttonClass({ size: "sm" })).children("Join for free")
          ),
        h.div.class("grid grid-cols-3 gap-2 px-4 pb-4").children(
          ...rooms.map(({ name, paint }) =>
            h.div.key(name).children(
              h.div.class("h-14 rounded-lg @md/safari:h-24", paint),
              h.p.class("mt-1 truncate text-xs font-medium").children(name)
            )
          )
        )
      )
    )
})
