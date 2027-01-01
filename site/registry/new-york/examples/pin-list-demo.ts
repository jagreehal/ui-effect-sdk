import { Icon } from "@/registry/new-york/lib/icon"
import {
  BellIcon,
  BookOpenIcon,
  CalendarIcon,
  FolderIcon,
  InboxIcon
} from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  PinButtonRef,
  PinListButton,
  PinListItem,
  PinListMedia,
  PinListSection,
  PinListText
} from "@/registry/new-york/ui/pin-list"
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const LIMIT = 3

const items = [
  { id: "inbox", icon: InboxIcon, name: "Inbox", about: "12 unread" },
  {
    id: "planner",
    icon: CalendarIcon,
    name: "Planner",
    about: "Two events today"
  },
  { id: "alerts", icon: BellIcon, name: "Alerts", about: "All quiet" },
  {
    id: "files",
    icon: FolderIcon,
    name: "Files",
    about: "Shared with the team"
  },
  { id: "handbook", icon: BookOpenIcon, name: "Handbook", about: "How we work" }
]

const nameOf = (id: string) => items.find((item) => item.id === id)?.name ?? id

const PinListDemoMessage = UiSchema.TaggedEnum({
  ToggledPin: { id: Schema.String },
  ClickedUnpinAll: {}
})

export const PinListDemo = Html.component({
  name: "PinListDemo",
  model: Schema.Struct({
    pinned: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: PinListDemoMessage
}).make({
  init: () => ({
    pinned: ["inbox", "planner"],
    note: `Pin up to ${LIMIT}.`
  }),
  update: {
    ToggledPin: ($, { id }) => {
      const pinned = $.model.pinned.includes(id)

      // Refused: with everything pinned, nothing is.
      if (!pinned && $.model.pinned.length >= LIMIT) {
        return $.evolve({
          note: () =>
            `${LIMIT} are pinned already. Unpin one to make room for ${
              nameOf(id)
            }.`
        })
      }

      return $.evolve({
        pinned: (ids) =>
          pinned ? ids.filter((other) => other !== id) : [...ids, id],
        note: () => `${nameOf(id)} ${pinned ? "unpinned" : "pinned"}.`
      }).viewTransition().run(
        HtmlCommand.focus(PinButtonRef.at(id), () => Component.noop)
      )
    },
    ClickedUnpinAll: ($) =>
      $.evolve({ pinned: () => [], note: () => "Nothing is pinned." })
        .viewTransition()
  },
  view: (h, model) => {
    const row = ({ about, icon, id, name }: (typeof items)[number]) =>
      PinListItem(h, { id }).children(
        PinListMedia(h).children(Icon(h, icon)),
        PinListText(h, { title: name, description: about }),
        PinListButton(h, { id, name, pinned: model.pinned.includes(id) })
          .on("click", PinListDemoMessage.ToggledPin({ id }))
      )

    const rest = items.filter(({ id }) => !model.pinned.includes(id))

    return h.div.class("flex w-full max-w-sm flex-col gap-5").children(
      model.pinned.length === 0
        ? null
        : PinListSection(h, { label: "Pinned" }).children(
          model.pinned.flatMap((id) => {
            const item = items.find((item) => item.id === id)

            return item === undefined ? [] : [row(item)]
          })
        ),
      PinListSection(h, { label: "Everything else" }).children(
        rest.map((item) => row(item))
      ),
      h.div.key("footer").class(
        "flex min-h-8 items-center justify-between gap-3 px-3"
      )
        .children(
          h.output.class("text-muted-foreground text-sm").children(model.note),
          Button(h, { variant: "outline", size: "sm" })
            .disabled(model.pinned.length === 0)
            .on("click", PinListDemoMessage.ClickedUnpinAll())
            .children("Unpin all")
        )
    )
  }
})
