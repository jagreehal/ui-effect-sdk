import { Icon } from "@/registry/new-york/lib/icon"
import { FolderIcon, Trash2Icon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/registry/new-york/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from "@/registry/new-york/ui/item"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const EmptyDemoMessage = UiSchema.TaggedEnum({
  ClickedCreate: {},
  ClickedImport: {},
  RemovedAlbum: { album: Schema.String }
})

const imported = ["Lisbon", "Garden", "Night walks"]

export const EmptyDemo = Html.component({
  name: "EmptyDemo",
  model: Schema.Struct({ albums: Schema.Array(Schema.String) }),
  message: EmptyDemoMessage
}).make({
  init: () => ({ albums: [] }),
  update: {
    ClickedCreate: ($) => $.evolve({ albums: () => ["Untitled album"] }),
    ClickedImport: ($) => $.evolve({ albums: () => imported }),
    RemovedAlbum: ($, { album }) =>
      $.evolve({ albums: (albums) => albums.filter((name) => name !== album) })
  },
  view: (h, { albums }) =>
    albums.length === 0
      ? Empty(h).key("empty").children(
        EmptyHeader(h).children(
          EmptyMedia(h, { variant: "icon" }).children(Icon(h, FolderIcon)),
          EmptyTitle(h).children("No albums yet"),
          EmptyDescription(h).children(
            "Photos you group together show up here. Start with an empty album, or bring some over."
          )
        ),
        EmptyContent(h, { class: "flex-row justify-center" }).children(
          Button(h).on("click", EmptyDemoMessage.ClickedCreate()).children(
            "New album"
          ),
          Button(h, { variant: "outline" })
            .on("click", EmptyDemoMessage.ClickedImport())
            .children("Import three")
        )
      )
      : ItemGroup(h, { class: "max-w-sm gap-2" }).key("albums").children(
        albums.map((album) =>
          Item(h, { variant: "outline" }).key(album).attr("role", "listitem")
            .children(
              ItemMedia(h, { variant: "icon" }).children(Icon(h, FolderIcon)),
              ItemContent(h).children(ItemTitle(h).children(album)),
              ItemActions(h).children(
                Button(h, { variant: "ghost", size: "icon-sm" })
                  .attr("aria-label", `Delete ${album}`)
                  .on("click", EmptyDemoMessage.RemovedAlbum({ album }))
                  .children(Icon(h, Trash2Icon))
              )
            )
        )
      )
})
