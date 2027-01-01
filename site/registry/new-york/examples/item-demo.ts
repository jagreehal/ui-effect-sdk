import { Icon } from "@/registry/new-york/lib/icon"
import {
  BadgeCheckIcon,
  ChevronRightIcon,
  InboxIcon
} from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  itemVariants
} from "@/registry/new-york/ui/item"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ItemDemoMessage = UiSchema.TaggedEnum({
  ToggledPause: {},
  OpenedBadge: {}
})

export const ItemDemo = Html.component({
  name: "ItemDemo",
  model: Schema.Struct({
    digest: Schema.Literals(["weekly", "paused"]),
    note: Schema.String
  }),
  message: ItemDemoMessage
}).make({
  init: () => ({ digest: "weekly" as const, note: "" }),
  update: {
    ToggledPause: ($) => {
      const digest = $.model.digest === "weekly" ? "paused" : "weekly"

      return $.evolve({
        digest: () => digest,
        note: () =>
          digest === "weekly" ? "The digest is back on." : "The digest stopped."
      })
    },
    OpenedBadge: ($) =>
      $.evolve({ note: () => "The verified badge would open here." })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md flex-col gap-4").children(
      Item(h, { variant: "outline" }).children(
        ItemMedia(h, { variant: "icon" }).children(Icon(h, InboxIcon)),
        ItemContent(h).children(
          ItemTitle(h).children("Reading digest"),
          ItemDescription(h).children(
            model.digest === "weekly"
              ? "Five long reads, every Sunday morning."
              : "Paused. Nothing comes until you turn it back on."
          )
        ),
        ItemActions(h).children(
          Button(h, { variant: "outline", size: "sm", class: "min-w-18" })
            .on("click", ItemDemoMessage.ToggledPause())
            .children(model.digest === "weekly" ? "Pause" : "Resume")
        )
      ),
      h.a
        .class(itemVariants({ variant: "outline", size: "sm" }))
        .attr("href", "#")
        // A real app links to the page; here `update` stands in for its router.
        .on("click", ItemDemoMessage.OpenedBadge(), { preventDefault: true })
        .children(
          ItemMedia(h, { variant: "icon" }).children(Icon(h, BadgeCheckIcon)),
          ItemContent(h).children(
            ItemTitle(h).children("Your studio is verified")
          ),
          ItemActions(h).children(
            Icon(h, ChevronRightIcon, { class: "size-4 rtl:rotate-180" })
          )
        ),
      h.output.class("text-muted-foreground min-h-5 px-1 text-sm").children(
        model.note
      )
    )
})
