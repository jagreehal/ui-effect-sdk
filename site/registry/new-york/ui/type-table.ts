import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger
} from "ui-effect-sdk/accordion"

/** Binds the open rows to the Model: `TypeTable(h).pipe(Accordion.value(model.open, (open) => Message.ToggledRows({ open })))`. */
export { Accordion as TypeTableElement }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The table. Several rows can be open at once unless `multiple: false`.
 * Register its elements once: `import "@ui-sdk/web/accordion"`.
 */
export const TypeTable = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly multiple?: boolean | undefined
    readonly size?: "default" | "compact" | undefined
  } = {}
) =>
  Accordion(h)
    .class(
      cn(
        "group/type-table bg-card text-card-foreground block w-full min-w-0 rounded-xl border p-1 text-sm",
        options.class
      )
    )
    .attrs({
      multiple: options.multiple === false ? undefined : "",
      "data-size": options.size ?? "default"
    })
    .children(
      h.div
        .key("head")
        .class(
          "text-muted-foreground flex gap-4 px-3 py-2 text-xs font-medium group-data-[size=compact]/type-table:py-1"
        )
        // Each row's name and type say what they are, so the headings are for the eye.
        .attr("aria-hidden", "true")
        .children(
          h.span.class("w-2/5").children("Prop"),
          h.span.children("Type")
        )
    )

export interface TypeTableItemOptions extends ClassOption {
  readonly name: string
  readonly type: string
  readonly optional?: boolean | undefined
  readonly deprecated?: boolean | undefined
  readonly disabled?: boolean | undefined
  /** Shown as Default when the row is open. */
  readonly defaultValue?: string | undefined
  /** What a function takes, by name. */
  readonly parameters?: Readonly<Record<string, string>> | undefined
}

/** One option. Its children are its description: `TypeTableItem(h, { name: "size", type: "number" }).children("In pixels.")`. */
export const TypeTableItem = <Msg>(
  h: Html.H<Msg>,
  options: TypeTableItemOptions
) => {
  const detail = (name: string, value: string) =>
    h.div.key(name).class("flex gap-4").children(
      h.dt.class("text-muted-foreground w-2/5 text-xs/5").children(name),
      h.dd.class("min-w-0").children(
        h.code.class("bg-muted rounded px-1.5 py-0.5 text-xs wrap-break-word")
          .children(value)
      )
    )

  return h.div.class("text-pretty").forward((description) =>
    AccordionItem(h)
      .class(
        cn(
          "data-open:bg-background data-open:border-border my-0.5 block rounded-lg border border-transparent",
          options.class
        )
      )
      .attrs({
        value: options.name,
        disabled: options.disabled === true ? "" : undefined
      })
      .children(
        AccordionHeader(h)(
          h.h3(
            AccordionTrigger(h)(
              h.button
                .class(
                  "group/type-row focus-visible:ring-ring/50 hover:bg-muted/50 data-disabled:opacity-50 data-disabled:hover:bg-transparent flex w-full items-center gap-4 rounded-lg px-3 py-2 text-start font-mono text-[0.8rem] outline-none group-data-[size=compact]/type-table:py-1 focus-visible:ring-3"
                )
                .attr("type", "button")
                .children(
                  h.span
                    .class(
                      cn(
                        "w-2/5 min-w-0 wrap-break-word",
                        options.deprecated === true &&
                          "text-muted-foreground line-through"
                      )
                    )
                    .children(
                      options.name,
                      options.optional === true && "?",
                      options.deprecated === true &&
                        h.span.class("sr-only").children(" (deprecated)")
                    ),
                  h.span.class("text-muted-foreground min-w-0 flex-1 truncate")
                    .children(options.type),
                  Icon(h, ChevronDownIcon, {
                    class:
                      "text-muted-foreground size-4 shrink-0 transition-transform group-data-open/type-row:rotate-180 motion-reduce:transition-none"
                  })
                )
            )
          )
        ),
        AccordionPanel(h)
          .class(
            "block border-t px-3 py-3 not-[:defined]:hidden [&[hidden]]:hidden"
          )
          .children(
            h.div.class("flex flex-col gap-3").children(
              description,
              h.dl.class("flex flex-col gap-2").children(
                // The row cuts a long type short; here it is whole.
                detail("Type", options.type),
                options.defaultValue !== undefined &&
                  detail("Default", options.defaultValue),
                Object.entries(options.parameters ?? {}).map(([name, type]) =>
                  detail(name, type)
                )
              )
            )
          )
      )
  )
}
