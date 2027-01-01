import { Icon } from "@/registry/new-york/lib/icon"
import { GripVerticalIcon } from "@/registry/new-york/lib/icons"
import {
  Kanban,
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanColumn,
  KanbanHandle,
  KanbanHeader,
  KanbanPreview,
  KanbanStatus
} from "@/registry/new-york/ui/kanban"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 3

const titles = new Map([
  ["docs", "Write the docs"],
  ["ci", "Set up CI"],
  ["library", "Build the library"],
  ["auth", "Add sign-in"],
  ["api", "Connect the API"],
  ["wireframes", "Draw wireframes"],
  ["tokens", "Pick design tokens"],
  ["research", "Talk to customers"]
])

const names = new Map([
  ["backlog", "Backlog"],
  ["doing", "In progress"],
  ["done", "Done"]
])

const happened = {
  PickedUp: "picked up",
  Moved: "moved",
  Dropped: "dropped",
  Cancelled: "move cancelled"
}

const title = (id: string) => titles.get(id) ?? id

const nameOf = (id: string) => names.get(id) ?? id

const Column = Schema.Struct({
  id: Schema.String,
  cards: Schema.Array(Schema.String)
})

const Place = Schema.Struct({ list: Schema.String, index: Schema.Number })

const KanbanDemoMessage = UiSchema.TaggedEnum({
  MovedCard: { id: Schema.String, from: Place, to: Place }
})

export const KanbanDemo = Html.component({
  name: "KanbanDemo",
  model: Schema.Struct({
    columns: Schema.Array(Column),
    note: Schema.String
  }),
  message: KanbanDemoMessage
}).make({
  init: () => ({
    columns: [
      { id: "backlog", cards: ["docs", "ci", "library", "auth"] },
      { id: "doing", cards: ["wireframes", "tokens"] },
      { id: "done", cards: ["research"] }
    ],
    note: `In progress takes ${LIMIT} cards at most.`
  }),
  update: {
    MovedCard: ($, { from, id, to }) => {
      const target = $.model.columns.find((column) => column.id === to.list)

      // Refused: In progress holds three cards at most.
      if (
        to.list === "doing" && from.list !== "doing" &&
        (target?.cards.length ?? 0) >= LIMIT
      ) {
        return $.evolve({
          note: () =>
            `In progress is full, so ${title(id)} stayed in ${
              nameOf(from.list)
            }.`
        })
      }

      return $.evolve({
        columns: (columns) =>
          columns.map((column) => {
            const rest = column.cards.filter((card) => card !== id)

            return {
              ...column,
              cards: column.id === to.list
                ? [...rest.slice(0, to.index), id, ...rest.slice(to.index)]
                : rest
            }
          }),
        note: () => `${title(id)} is in ${nameOf(to.list)}.`
      })
    }
  },
  view: (h, model) =>
    h.div.class("flex w-full flex-col gap-3").children(
      Kanban(h, {
        props: {
          lists: model.columns.map(({ cards, id }) => ({ id, items: cards }))
        },
        onEmit: ({ from, id, to }) =>
          KanbanDemoMessage.MovedCard({ id, from, to }),
        view: (kanban) => {
          const { announcement, moving } = kanban

          return KanbanBoard(h, kanban).children(
            model.columns.map((column) =>
              KanbanColumn(h).key(column.id).children(
                KanbanHeader(h).children(
                  nameOf(column.id),
                  h.span.class("text-muted-foreground font-normal tabular-nums")
                    .children(
                      column.id === "doing"
                        ? `${column.cards.length} of ${LIMIT}`
                        : String(column.cards.length)
                    )
                ),
                KanbanCards(h, kanban, {
                  id: column.id,
                  label: nameOf(column.id)
                }).children(
                  column.cards.map((id) =>
                    KanbanCard(h, kanban, { id }).children(
                      KanbanHandle(h, kanban, { id })
                        .attr("aria-label", `Move ${title(id)}`)
                        .children(Icon(h, GripVerticalIcon)),
                      title(id)
                    )
                  )
                )
              )
            ),
            KanbanPreview(h, kanban)?.children(
              moving === undefined ? "" : title(moving.id)
            ),
            KanbanStatus(h, kanban).children(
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
