// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { ChevronDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

const sizes = {
  default: "h-8",
  sm: "h-7 rounded-[min(var(--radius-md),10px)]"
} as const

/**
 * The browser's own `<select>`, with a chevron. `class` sizes the box around it:
 * `NativeSelect(h).attr("aria-label", "Status").value(model.status).on("change", ({ value }) => Message.ChoseStatus({ value })).children(NativeSelectOption(h).attr("value", "todo").children("To do"))`.
 */
export const NativeSelect = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly size?: keyof typeof sizes | undefined } = {}
) =>
  h.select
    .class(
      cn(
        "border-input dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 w-full min-w-0 appearance-none rounded-lg border bg-transparent ps-2.5 pe-8 text-base md:text-sm transition-colors outline-none select-none focus-visible:ring-3 aria-invalid:ring-3 disabled:cursor-not-allowed",
        sizes[options.size ?? "default"]
      )
    )
    .forward((select) =>
      h.div
        .class(
          cn("relative w-fit has-[select:disabled]:opacity-50", options.class)
        )
        .children(
          select,
          Icon(h, ChevronDownIcon, {
            class:
              "text-muted-foreground pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2"
          })
        )
    )

// The system colours keep the browser's own list readable in both themes.
const listClass = "bg-[Canvas] text-[CanvasText]"

export const NativeSelectOption = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.option.class(cn(listClass, options.class))

/** Options under a heading: `NativeSelectOptGroup(h).attr("label", "Design").children(...)`. */
export const NativeSelectOptGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.optgroup.class(cn(listClass, options.class))
