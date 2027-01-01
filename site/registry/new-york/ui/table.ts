// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A table in a box that scrolls sideways when it's too wide. The box takes
 * focus so the arrow keys can scroll it, and `label` names it:
 * `Table(h, { label: "Invoices" }).children(TableHeader(h).children(...), TableBody(h).children(...))`.
 */
export const Table = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly label: string }
) =>
  h.table
    .class(cn("w-full caption-bottom text-sm", options.class))
    .forward((table) =>
      h.div
        .class(
          "focus-visible:ring-ring/50 relative w-full overflow-x-auto rounded-sm outline-none focus-visible:ring-3"
        )
        .attrs({ role: "region", tabindex: "0", "aria-label": options.label })
        .children(table)
    )

/** The `<thead>`: `TableHeader(h).children(TableRow(h).children(TableHead(h).children("Invoice")))`. */
export const TableHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.thead.class(cn("[&_tr]:border-b", options.class))

export const TableBody = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tbody.class(cn("[&_tr:last-child]:border-0", options.class))

/** The `<tfoot>`, for totals. */
export const TableFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tfoot.class(
    cn(
      "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
      options.class
    )
  )

/** A row. Mark a selected one with `.attr("data-state", "selected")`. */
export const TableRow = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.tr.class(
    cn(
      "hover:bg-muted/50 data-[state=selected]:bg-muted has-aria-expanded:bg-muted/50 border-b transition-colors",
      options.class
    )
  )

/** A header cell: `TableHead(h, { class: "text-end" }).children("Amount")`. */
export const TableHead = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.th
    .class(
      cn(
        "text-muted-foreground h-10 px-2 text-start align-middle font-medium whitespace-nowrap",
        options.class
      )
    )
    .attr("scope", "col")

/** A data cell: `TableCell(h, { class: "font-medium" }).children("INV001")`. */
export const TableCell = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.td.class(cn("p-2 align-middle whitespace-nowrap", options.class))

/** A caption, drawn below the table: `TableCaption(h).children("Invoices from this quarter.")`. */
export const TableCaption = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.caption.class(cn("text-muted-foreground mt-4 text-sm", options.class))
