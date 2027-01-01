import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronRightIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Badge } from "@/registry/new-york/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/registry/new-york/ui/collapsible"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

export interface SchemaField {
  readonly name: string
  readonly type: string
  readonly description?: string | undefined
  readonly required?: boolean | undefined
  /** For a parameter: where it goes. */
  readonly in?: "path" | "query" | "header" | undefined
  /** For an object, or the items of an array: what's inside. */
  readonly fields?: ReadonlyArray<SchemaField> | undefined
}

const methods = {
  GET: "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
  POST: "bg-sky-500/15 text-sky-800 dark:text-sky-300",
  PUT: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  PATCH: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  DELETE: "bg-destructive/10 text-destructive dark:bg-destructive/20"
} as const

/** An endpoint: `SchemaDisplay(h).children(SchemaDisplayHeader(h, { method: "GET", path: "/berths" }), SchemaDisplaySection(h, ...))`. */
export const SchemaDisplay = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.section.class(
    cn(
      "bg-card text-card-foreground w-full min-w-0 divide-y overflow-hidden rounded-xl border text-sm wrap-anywhere",
      options.class
    )
  )

/** The method and the path, with `{placeholders}` picked out. */
export const SchemaDisplayHeader = <Msg>(
  h: Html.H<Msg>,
  options: { readonly method: keyof typeof methods; readonly path: string }
) =>
  h.header.class("flex items-center gap-3 px-4 py-3").children(
    Badge(h, { class: cn("font-mono", methods[options.method]) }).children(
      options.method
    ),
    h.h3.class("min-w-0 font-mono wrap-anywhere").attr("dir", "ltr").children(
      options.path.split(/(\{[^}]*\})/).map((part, index) =>
        h.span.key(String(index)).class(
          part.startsWith("{") && "text-sky-700 dark:text-sky-300"
        ).children(part)
      )
    )
  )

export const SchemaDisplayDescription = <Msg>(h: Html.H<Msg>) =>
  h.p.class("text-muted-foreground px-4 py-3")

interface Folds<Msg> {
  /** Whether the section or field with this id is open. */
  readonly isOpen: (id: string) => boolean
  readonly onToggle: (id: string, open: boolean) => Msg
}

const trigger =
  "group/schema hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full items-center gap-2 px-4 py-3 text-start outline-none focus-visible:ring-3 focus-visible:ring-inset"

const chevron =
  "text-muted-foreground size-4 shrink-0 transition-transform group-aria-expanded/schema:rotate-90 motion-reduce:transition-none rtl:rotate-180 rtl:group-aria-expanded/schema:rotate-90"

const Field = <Msg>(
  h: Html.H<Msg>,
  field: SchemaField,
  folds: Folds<Msg> & { readonly id: string }
): View.Content<Msg> => {
  const { description, fields, name, required, type } = field
  const { id } = folds

  const about = h.span.class("min-w-0").children(
    h.span.class("flex flex-wrap items-center gap-2").children(
      h.code.class("font-mono").children(name),
      Badge(h, { variant: "outline", class: "font-mono font-normal" })
        .children(type),
      field.in !== undefined &&
        Badge(h, { variant: "secondary" }).children(field.in),
      required === true &&
        Badge(h, { variant: "destructive" }).children("required")
    ),
    description !== undefined &&
      h.span.class("text-muted-foreground mt-1 block").children(description)
  )

  // A path and a query parameter may share a name.
  return h.li.key(`${field.in ?? ""}:${id}`).children(
    fields === undefined
      ? h.div.class("py-3 ps-10 pe-4").children(about)
      : Collapsible(h)
        .class("block")
        .pipe(
          Collapsible.open(
            folds.isOpen(id),
            (open) => folds.onToggle(id, open)
          )
        )
        .children(
          CollapsibleTrigger(h)(
            h.button.class(trigger).attr("type", "button").children(
              Icon(h, ChevronRightIcon, { class: chevron }),
              about
            )
          ),
          CollapsibleContent(h, { class: "border-t ps-4" }).children(
            FieldList(h, fields, folds)
          )
        )
  )
}

const FieldList = <Msg>(
  h: Html.H<Msg>,
  fields: ReadonlyArray<SchemaField>,
  parent: Folds<Msg> & { readonly id: string }
) =>
  h.ul.class("divide-y").children(
    fields.map((field) =>
      Field(h, field, { ...parent, id: `${parent.id}.${field.name}` })
    )
  )

/**
 * A titled list of fields. Its id is `title`, and a field with fields of its
 * own has an id such as `Request body.boat`. You hold which are open:
 *
 * `SchemaDisplaySection(h, { title: "Parameters", fields, isOpen: (id) => model.open.includes(id), onToggle: (id, open) => Message.ToggledPart({ id, open }) })`
 *
 * Register its elements once: `import "@ui-sdk/web/collapsible"`.
 */
export const SchemaDisplaySection = <Msg>(
  h: Html.H<Msg>,
  options: Folds<Msg> & {
    readonly title: string
    readonly fields: ReadonlyArray<SchemaField>
  }
) => {
  const { fields, isOpen, onToggle, title } = options

  return Collapsible(h)
    .class("block")
    .pipe(Collapsible.open(isOpen(title), (open) => onToggle(title, open)))
    .children(
      CollapsibleTrigger(h)(
        h.button.class(trigger).attr("type", "button").children(
          Icon(h, ChevronRightIcon, { class: chevron }),
          h.span.class("me-auto font-medium").children(title),
          Badge(h, { variant: "secondary" }).children(
            String(fields.length),
            h.span.class("sr-only").children(
              fields.length === 1 ? " field" : " fields"
            )
          )
        )
      ),
      CollapsibleContent(h, {
        class: cn("border-t", isOpen(title) && "not-[:defined]:block")
      }).children(
        FieldList(h, fields, { isOpen, onToggle, id: title })
      )
    )
}
