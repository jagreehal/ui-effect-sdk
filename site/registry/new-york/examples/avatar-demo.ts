// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/avatar"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount
} from "@/registry/new-york/ui/avatar"
import { Schema } from "effect"
import { Component } from "effect/ui"
import { Html } from "effect/ui/html"

// In your app, a photo's URL.
const face = (
  { hair, shirt, skin, sky }: Record<"hair" | "shirt" | "skin" | "sky", string>
) =>
  `data:image/svg+xml,${
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${sky}"/><circle cx="32" cy="27" r="16" fill="${hair}"/><rect x="27" y="36" width="10" height="14" fill="${skin}"/><ellipse cx="32" cy="31" rx="11" ry="13" fill="${skin}"/><path d="M8 68c2-16 12-20 24-20s22 4 24 20z" fill="${shirt}"/><path d="M20 28c4-10 20-10 24 0-4-4-20-4-24 0z" fill="${hair}"/></svg>`
    )
  }`

const people = {
  amara: {
    name: "Amara Diallo",
    initials: "AD",
    photo: face({
      sky: "#fcd9a8",
      skin: "#8d5a3b",
      hair: "#2b1a12",
      shirt: "#0f766e"
    })
  },
  jonas: {
    name: "Jonas Berg",
    initials: "JB",
    photo: face({
      sky: "#bfdbfe",
      skin: "#f0c8a4",
      hair: "#a16207",
      shirt: "#1e3a8a"
    })
  },
  mei: {
    name: "Mei Tanaka",
    initials: "MT",
    photo: face({
      sky: "#ddd6fe",
      skin: "#eac09a",
      hair: "#1f2937",
      shirt: "#9d174d"
    })
  }
} as const

export const AvatarDemo = Html.component({
  name: "AvatarDemo",
  model: Schema.Struct({}),
  message: Component.Noop
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => {
    const photo = (
      { initials, name, photo }: typeof people[keyof typeof people]
    ) => [
      h.img.attrs({ src: photo, alt: name }),
      AvatarFallback(h).children(initials)
    ]

    return h.div.class("flex flex-wrap items-center justify-center gap-10")
      .children(
        Avatar(h, { size: "lg" }).children(...photo(people.amara)),
        Avatar(h, { size: "lg" }).children(
          ...photo(people.jonas),
          AvatarBadge(h, { class: "bg-green-600 dark:bg-green-500" })
            .children(h.span.class("sr-only").children("Online"))
        ),
        Avatar(h, { size: "lg" }).attrs({
          role: "img",
          "aria-label": "Tomasz Lis, no photo"
        }).children(AvatarFallback(h).children("TL")),
        AvatarGroup(h).children(
          Avatar(h).children(...photo(people.amara)),
          Avatar(h).children(...photo(people.jonas)),
          Avatar(h).children(...photo(people.mei)),
          AvatarGroupCount(h).children(
            "+4",
            h.span.class("sr-only").children(" more people")
          )
        )
      )
  }
})
