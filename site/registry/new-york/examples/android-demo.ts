import { Icon } from "@/registry/new-york/lib/icon"
import {
  BellIcon,
  CloudIcon,
  HomeIcon,
  SearchIcon,
  SunIcon,
  UserIcon,
  WavesIcon
} from "@/registry/new-york/lib/icons"
import { Android, AndroidScreen } from "@/registry/new-york/ui/android"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

const hours = [
  { time: "09:00", icon: CloudIcon, wind: "8 kn" },
  { time: "12:00", icon: SunIcon, wind: "12 kn" },
  { time: "15:00", icon: SunIcon, wind: "15 kn" },
  { time: "18:00", icon: WavesIcon, wind: "11 kn" }
]

export const AndroidDemo = Html.component({
  name: "AndroidDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Android(h).children(
      AndroidScreen(h, { class: "flex flex-col text-xs" }).children(
        h.div.class("flex justify-between px-5 pt-3 font-medium").children(
          h.span.children("10:24"),
          h.span.children("82%")
        ),
        h.div.class("flex items-center justify-between px-4 pt-6 pb-3")
          .children(
            h.div.children(
              h.p.class("text-muted-foreground").children("Harbour"),
              h.p.class("text-base font-semibold").children("Tern Bay")
            ),
            Icon(h, BellIcon, { class: "size-4" })
          ),
        h.div
          .class(
            "mx-3 rounded-2xl bg-linear-to-br from-sky-600 to-indigo-700 p-4 text-white"
          )
          .children(
            h.p.children("High tide at 14:10"),
            h.p.class("mt-6 text-3xl font-semibold").children("4.2 m"),
            h.p.children("Good for sailing until 16:30")
          ),
        h.ul.class("mt-3 flex flex-col gap-1.5 px-3").children(
          ...hours.map(({ icon, time, wind }) =>
            h.li
              .key(time)
              .class(
                "bg-muted flex items-center gap-2 rounded-xl px-3 py-2.5 [&_svg]:size-4"
              )
              .children(
                Icon(h, icon),
                h.span.class("flex-1").children(time),
                h.span.class("text-muted-foreground").children(wind)
              )
          )
        ),
        h.div
          .class(
            "text-muted-foreground mt-auto flex justify-around border-t px-4 pt-3 pb-5 [&_svg]:size-4"
          )
          .children(
            Icon(h, HomeIcon, { class: "text-foreground" }),
            Icon(h, SearchIcon),
            Icon(h, UserIcon)
          )
      )
    )
})
