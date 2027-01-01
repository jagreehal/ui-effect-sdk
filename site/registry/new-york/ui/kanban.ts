import { cn } from "@/registry/new-york/lib/utils"
import type { ListParts } from "@/registry/new-york/ui/list"
import { ListItem, ListPreview } from "@/registry/new-york/ui/list"
import type { Html } from "effect/ui/html"

/**
 * The board's behaviour, from Effect UI's kit: dragging, the keyboard and the
 * announcements. Your Model holds each column's card ids, passed as `lists`;
 * a drop emits `Moved { id, from, to }` once, and your `update` decides.
 * Draw the parts below in its `view`.
 */
export {
  List as Kanban,
  ListHandle as KanbanHandle,
  ListStatus as KanbanStatus
} from "@/registry/new-york/ui/list"

export type KanbanParts = ListParts

interface ClassOption {
  readonly class?: string | undefined
}

/** The row of columns. It scrolls sideways when they don't fit. */
export const KanbanBoard = <Msg>(
  h: Html.H<Msg>,
  kanban: KanbanParts,
  options: ClassOption = {}
) =>
  kanban.root(
    h.div.class(
      cn("flex w-full items-stretch gap-4 overflow-x-auto p-1", options.class)
    )
  )

/** One column: a `KanbanHeader`, then a `KanbanCards`. */
export const KanbanColumn = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.section.class(
    cn(
      "bg-card text-card-foreground flex min-h-40 min-w-44 flex-1 flex-col rounded-xl border text-sm",
      options.class
    )
  )

export const KanbanHeader = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.h3.class(
    cn(
      "flex items-center justify-between gap-2 border-b px-3 py-2.5 font-medium",
      options.class
    )
  )

/** A column's cards, for an id of `lists`. Draw it when it's empty too, so a card can land there. */
export const KanbanCards = <Msg>(
  h: Html.H<Msg>,
  kanban: KanbanParts,
  options: ClassOption & { readonly id: string; readonly label: string }
) =>
  kanban.list({
    element: h.ul
      .class(
        cn(
          "data-drop-target:bg-muted/60 flex flex-1 flex-col gap-2 rounded-b-xl p-2 transition-colors",
          options.class
        )
      )
      .attr("aria-label", options.label),
    id: options.id
  })

const card = "items-start py-2.5"

/** One card. A pointer drags it from anywhere; its `KanbanHandle` moves it from the keyboard. */
export const KanbanCard = <Msg>(
  h: Html.H<Msg>,
  kanban: KanbanParts,
  options: ClassOption & { readonly id: string }
) => ListItem(h, kanban, { id: options.id, class: cn(card, options.class) })

/** The copy that follows the pointer. `undefined` unless one is dragging. */
export const KanbanPreview = <Msg>(
  h: Html.H<Msg>,
  kanban: KanbanParts,
  options: ClassOption = {}
) => ListPreview(h, kanban, { class: cn(card, "rotate-2", options.class) })
