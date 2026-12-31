// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, ChevronDownIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Select,
  SelectContent as SelectContentElement,
  SelectGroup as SelectGroupElement,
  SelectGroupLabel,
  SelectItem as SelectItemElement,
  SelectItemIndicator,
  SelectSeparator as SelectSeparatorElement,
  SelectTrigger as SelectTriggerElement,
  SelectValue as SelectValueElement
} from "ui-effect-sdk/select"

/**
 * The root. The Model owns the choice, and `placeholder` shows while there is none:
 * `Select(h).attr("placeholder", "Pick a role").pipe(Select.value(Role, model.role, (role) => Message.ChoseRole({ role })))`.
 * Register its elements once: `import "@ui-sdk/web/select"`.
 */
export { Select }

interface ClassOption {
  readonly class?: string | undefined
}

const sizes = {
  default: "h-8",
  sm: "h-7 rounded-[min(var(--radius-md),10px)]"
} as const

/**
 * The button that opens the list, with a chevron after its children:
 * `SelectTrigger(h).attr("aria-label", "Role").children(SelectValue(h))`.
 * In a `Field`, its `FieldLabel` names it instead.
 */
export const SelectTrigger = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly size?: keyof typeof sizes | undefined } = {}
) =>
  h.button
    .class(
      cn(
        "border-input data-placeholder:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 flex w-fit max-w-full items-center justify-between gap-1.5 rounded-lg border bg-transparent ps-2.5 pe-2 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 aria-invalid:ring-3 disabled:cursor-not-allowed disabled:opacity-50",
        sizes[options.size ?? "default"],
        options.class
      )
    )
    .attr("type", "button")
    .forward((button) =>
      SelectTriggerElement(h)(
        button.children(
          Icon(h, ChevronDownIcon, {
            class: "text-muted-foreground pointer-events-none size-4 shrink-0"
          })
        )
      )
    )

/** The chosen item's text, or the root's `placeholder`. */
export const SelectValue = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  SelectValueElement(h).class(
    cn("block min-w-0 flex-1 truncate text-start", options.class)
  )

/** The list, below its trigger and at least as wide. It scrolls when it runs out of room. */
export const SelectContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  SelectContentElement(h).class(
    cn(
      "bg-popover text-popover-foreground ring-foreground/10 z-50 block max-h-[min(20rem,var(--available-height))] min-w-[max(9rem,var(--anchor-width))] scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg p-1 shadow-md ring-1 outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** Items under a `SelectLabel`, which names the group. */
export const SelectGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  SelectGroupElement(h).class(cn("block", options.class))

export const SelectLabel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  SelectGroupLabel(h).class(
    cn(
      "text-muted-foreground block px-1.5 py-1 text-xs select-none",
      options.class
    )
  )

/** An option's row, shared with the combobox and the listbox. */
export const selectItemClass =
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 ps-1.5 pe-8 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&[hidden]]:hidden [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

/** Where the check sits in an option's row. */
export const selectIndicatorClass =
  "absolute end-2 grid size-4 place-items-center not-[:defined]:hidden [&[hidden]]:hidden"

/** An option, with a check while it's chosen: `SelectItem(h).attr("value", "admin").children("Admin")`. */
export const SelectItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  SelectItemElement(h).class(cn(selectItemClass, options.class)).forward(
    (item) =>
      item.children(
        SelectItemIndicator(h).class(selectIndicatorClass).children(
          Icon(h, CheckIcon)
        )
      )
  )

export const SelectSeparator = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  SelectSeparatorElement(h).class(
    cn("bg-border -mx-1 my-1 block h-px", options.class)
  )
