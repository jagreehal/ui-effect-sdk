import { Icon } from "@/registry/new-york/lib/icon"
import { GripVerticalIcon } from "@/registry/new-york/lib/icons"
import {
  List,
  ListGroup,
  ListHandle,
  ListHeader,
  ListItem,
  ListItems,
  ListPreview,
  ListRoot,
  ListStatus
} from "@/registry/new-york/ui/list"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const titles = new Map([
  ["invites", "Invite links that expire"],
  ["export", "Export to CSV"],
  ["search", "Faster search"],
  ["themes", "Custom themes"],
  ["offline", "Offline mode"],
  ["login", "Passkey sign-in"]
])

const groups = new Map([
  ["next", { name: "Next", color: "var(--color-amber-500)" }],
  ["later", { name: "Later", color: "var(--color-sky-500)" }],
  ["shipped", { name: "Shipped", color: "var(--color-emerald-500)" }]
])

const happened = {
  PickedUp: "picked up",
  Moved: "moved",
  Dropped: "dropped",
  Cancelled: "move cancelled"
}

const title = (id: string) => titles.get(id) ?? id

const nameOf = (id: string) => groups.get(id)?.name ?? id

const Place = Schema.Struct({ list: Schema.String, index: Schema.Number })

const ListDemoMessage = UiSchema.TaggedEnum({
  MovedRow: { id: Schema.String, from: Place, to: Place }
})

export const ListDemo = Html.component({
  name: "ListDemo",
  model: Schema.Struct({
    groups: Schema.Array(Schema.Struct({
      id: Schema.String,
      rows: Schema.Array(Schema.String)
    })),
    note: Schema.String
  }),
  message: ListDemoMessage
}).make({
  init: () => ({
    groups: [
      { id: "next", rows: ["invites", "export"] },
      { id: "later", rows: ["search", "themes", "offline"] },
      { id: "shipped", rows: ["login"] }
    ],
    note: "Once something ships, it stays shipped."
  }),
  update: {
    MovedRow: ($, { from, id, to }) =>
      // Refused: a feature people already have can't go back on the plan.
      from.list === "shipped" && to.list !== "shipped"
        ? $.evolve({
          note: () =>
            `${title(id)} has shipped, so it can't move to ${nameOf(to.list)}.`
        })
        : $.evolve({
          groups: (groups) =>
            groups.map((group) => {
              const rest = group.rows.filter((row) => row !== id)

              return {
                ...group,
                rows: group.id === to.list
                  ? [...rest.slice(0, to.index), id, ...rest.slice(to.index)]
                  : rest
              }
            }),
          note: () =>
            `${title(id)} is number ${to.index + 1} in ${nameOf(to.list)}.`
        })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md flex-col gap-3").children(
      List(h, {
        props: {
          lists: model.groups.map(({ id, rows }) => ({ id, items: rows }))
        },
        onEmit: ({ from, id, to }) =>
          ListDemoMessage.MovedRow({ id, from, to }),
        view: (list) => {
          const { announcement, moving } = list

          return ListRoot(h, list).children(
            model.groups.map((group) =>
              ListGroup(h).key(group.id).children(
                ListHeader(h, {
                  name: nameOf(group.id),
                  color: groups.get(group.id)?.color
                }),
                ListItems(h, list, { id: group.id, label: nameOf(group.id) })
                  .children(
                    group.rows.map((id) =>
                      ListItem(h, list, { id }).children(
                        ListHandle(h, list, { id })
                          .attr("aria-label", `Move ${title(id)}`)
                          .children(Icon(h, GripVerticalIcon)),
                        title(id)
                      )
                    )
                  )
              )
            ),
            ListPreview(h, list)?.children(
              moving === undefined ? "" : title(moving.id)
            ),
            ListStatus(h, list).children(
              announcement === undefined
                ? ""
                : `${title(announcement.id)}, ${happened[announcement._tag]}, ${
                  nameOf(announcement.list)
                }, ${announcement.position} of ${announcement.count}`
            )
          )
        }
      }),
      h.output.class("text-muted-foreground px-1 text-sm").children(model.note)
    )
})
