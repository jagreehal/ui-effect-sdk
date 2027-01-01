import { Icon } from "@/registry/new-york/lib/icon"
import {
  GitBranchIcon,
  LoaderIcon,
  SearchIcon
} from "@/registry/new-york/lib/icons"
import {
  Marker,
  MarkerContent,
  MarkerIcon,
  markerVariants
} from "@/registry/new-york/ui/marker"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const MarkerDemo = Html.component({
  name: "MarkerDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-sm flex-col gap-6").children(
      Marker(h, { variant: "separator" }).children(
        MarkerContent(h).children("Yesterday")
      ),
      Marker(h).children(
        MarkerIcon(h).children(Icon(h, SearchIcon)),
        MarkerContent(h).children("Searched 12 recipes")
      ),
      h.a.class(markerVariants()).attr("href", "#installation").children(
        MarkerIcon(h).children(Icon(h, GitBranchIcon)),
        MarkerContent(h).children("Started a copy of this chat")
      ),
      Marker(h, { variant: "border" }).children(
        MarkerContent(h).children("Lena joined the conversation")
      ),
      Marker(h).attr("role", "status").children(
        MarkerIcon(h).children(
          Icon(h, LoaderIcon, {
            class: "size-4 animate-spin motion-reduce:animate-none"
          })
        ),
        MarkerContent(h).children("Reading the oven's manual…")
      )
    )
})
