import { cn } from "@/registry/new-york/lib/utils"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import { SortableGroup } from "effect/ui/kit"

/**
 * The list's behaviour, from Effect UI's kit: dragging, the keyboard and the
 * announcements. Your Model holds each group's row ids, passed as `lists`; a
 * drop emits `Moved { id, from, to }` once, and your `update` decides. Draw
 * the parts below in its `view`.
 */
export { SortableGroup as List }

export type ListParts = Component.Headless.Parts<typeof SortableGroup>

interface ClassOption {
  readonly class?: string | undefined
}

/** The groups, one under another. */
export const ListRoot = <Msg>(
  h: Html.H<Msg>,
  list: ListParts,
  options: ClassOption = {}
) => list.root(h.div.class(cn("flex w-full flex-col gap-3", options.class)))

/** One group: a `ListHeader`, then its `ListItems`. */
export const ListGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.section.class(
    cn(
      "bg-card text-card-foreground overflow-hidden wrap-anywhere rounded-xl border text-sm",
      options.class
    )
  )

/** The group's name, after a dot in `color`, any CSS colour. */
export const ListHeader = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly name: string
    readonly color?: string | undefined
  }
) =>
  h.h3
    .class(
      cn(
        "flex items-center gap-2 border-b px-3 py-2.5 font-medium",
        options.class
      )
    )
    .children(
      h.span
        .class("bg-muted-foreground size-2 shrink-0 rounded-full")
        .style({ background: options.color })
        .attr("aria-hidden", "true"),
      options.name
    )

/** A group's rows, for an id of `lists`. Draw it when it's empty too, so a row can land there. */
export const ListItems = <Msg>(
  h: Html.H<Msg>,
  list: ListParts,
  options: ClassOption & { readonly id: string; readonly label: string }
) =>
  list.list({
    element: h.ul
      .class(
        cn(
          "data-drop-target:bg-muted/60 flex min-h-14 flex-col gap-2 p-2 transition-colors motion-reduce:transition-none",
          options.class
        )
      )
      .attr("aria-label", options.label),
    id: options.id
  })

const row =
  "bg-background text-foreground relative flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"

/** One row. A pointer drags it from anywhere; its `ListHandle` moves it from the keyboard. */
export const ListItem = <Msg>(
  h: Html.H<Msg>,
  list: ListParts,
  options: ClassOption & { readonly id: string }
) =>
  list.item({
    element: h.li.key(options.id).class(
      cn(
        row,
        "data-moving:opacity-50 has-[[aria-pressed=true]]:border-ring has-[[aria-pressed=true]]:ring-ring/50 cursor-grab touch-manipulation has-[[aria-pressed=true]]:opacity-100 has-[[aria-pressed=true]]:ring-3",
        "before:bg-primary before:pointer-events-none before:absolute before:inset-x-0 before:hidden before:h-0.5 before:rounded-full data-[drop-position=after]:before:-bottom-[6px] data-[drop-position=after]:before:block data-[drop-position=before]:before:-top-[6px] data-[drop-position=before]:before:block",
        options.class
      )
    ),
    id: options.id
  })

/**
 * Picks the row up and drops it: Space or Enter, then Up and Down within the
 * group and Left and Right between groups. Name it with `aria-label`.
 */
export const ListHandle = <Msg>(
  h: Html.H<Msg>,
  list: ListParts,
  options: ClassOption & { readonly id: string }
) =>
  list.handle({
    element: h.button.class(
      cn(
        "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 -ms-1 relative after:absolute after:-inset-1.5 grid size-5 shrink-0 cursor-grab place-items-center rounded-sm outline-none focus-visible:ring-3 active:cursor-grabbing [&_svg]:size-3.5",
        options.class
      )
    ),
    id: options.id
  })

/** The copy that follows the pointer. `undefined` unless one is dragging. */
export const ListPreview = <Msg>(
  h: Html.H<Msg>,
  list: ListParts,
  options: ClassOption = {}
) => list.preview(h.div.class(cn(row, "shadow-lg", options.class)))

/** The live region that says where the held row is. */
export const ListStatus = <Msg>(h: Html.H<Msg>, list: ListParts) =>
  list.status(h.div.class("sr-only"))
