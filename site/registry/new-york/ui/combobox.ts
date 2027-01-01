// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import {
  CheckIcon,
  ChevronDownIcon,
  XIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { inputClass } from "@/registry/new-york/ui/input"
import {
  selectIndicatorClass,
  selectItemClass
} from "@/registry/new-york/ui/select"
import type { Html } from "effect/ui/html"
import {
  Combobox,
  ComboboxChip as ComboboxChipElement,
  ComboboxChipRemove,
  ComboboxChips as ComboboxChipsElement,
  ComboboxContent as ComboboxContentElement,
  ComboboxEmpty as ComboboxEmptyElement,
  ComboboxInput as ComboboxInputElement,
  ComboboxItem as ComboboxItemElement,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger
} from "ui-effect-sdk/combobox"

/**
 * The root. The answer is one of the options, or several with `multiple`:
 * `Combobox(h).pipe(Combobox.value(Country, model.country, (country) => Message.ChoseCountry({ country }))).children(ComboboxInput(h).attr("placeholder", "Pick a country"), ComboboxContent(h).children(...))`.
 * Register its elements once: `import "@ui-sdk/web/combobox"`.
 */
export { Combobox, ComboboxList }

interface ClassOption {
  readonly class?: string | undefined
}

/** The field that filters the list, with a chevron that opens it. */
export const ComboboxInput = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.input.class(cn(inputClass, "pe-8", options.class)).forward((input) =>
    h.div.class("relative w-full").children(
      ComboboxInputElement(h)(input),
      ComboboxTrigger(h)(
        h.button
          .class(
            "text-muted-foreground absolute inset-y-0 end-0 grid w-8 place-items-center outline-none disabled:opacity-50 [&_svg]:size-4"
          )
          .attrs({ type: "button", "aria-label": "Show options" })
          .children(Icon(h, ChevronDownIcon))
      )
    )
  )

/** The box around the chips and a `ComboboxChipsInput`, for `multiple`. Put the input last. */
export const ComboboxChips = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  ComboboxChipsElement(h).class(
    cn(
      "border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-destructive/20 flex min-h-8 w-full flex-wrap items-center gap-1 rounded-lg border bg-transparent p-1 text-sm transition-colors focus-within:ring-3",
      options.class
    )
  )

/** A chosen option in the field, with its remove button: `ComboboxChip(h, { value: "ie", label: "Ireland" })`. */
export const ComboboxChip = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly value: string; readonly label: string }
) =>
  ComboboxChipElement(h).key(options.value).attr("value", options.value)
    .class(
      cn(
        "bg-muted text-foreground focus-visible:ring-ring/50 flex h-5.5 items-center gap-1 rounded-sm ps-1.5 text-xs font-medium whitespace-nowrap outline-none focus-visible:ring-3",
        options.class
      )
    )
    .children(
      options.label,
      ComboboxChipRemove(h)(
        h.button
          .class(
            "text-muted-foreground hover:text-foreground relative after:absolute after:-inset-y-0.5 after:-inset-x-0.5 grid h-full w-5 place-items-center [&_svg]:size-3"
          )
          .attrs({ type: "button", "aria-label": `Remove ${options.label}` })
          .children(Icon(h, XIcon))
      )
    )

export const ComboboxChipsInput = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.input
    .class(
      cn(
        "placeholder:text-muted-foreground h-5.5 min-w-16 flex-1 bg-transparent px-1.5 text-base outline-none md:text-sm",
        options.class
      )
    )
    .forward((input) => ComboboxInputElement(h)(input))

/** The list, as wide as the field. */
export const ComboboxContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ComboboxContentElement(h).class(
    cn(
      "bg-popover text-popover-foreground ring-foreground/10 z-50 block max-h-[min(18rem,var(--available-height))] w-(--anchor-width) scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg p-1 shadow-md ring-1 outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** Shows while nothing matches. */
export const ComboboxEmpty = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  ComboboxEmptyElement(h).class(
    cn(
      "text-muted-foreground block py-2 text-center text-sm empty:hidden not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** An option, with a check while it's chosen: `ComboboxItem(h).attrs({ value: "ie", label: "Ireland" }).children("Ireland")`. */
export const ComboboxItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  ComboboxItemElement(h).class(cn(selectItemClass, options.class)).forward(
    (item) =>
      item.children(
        ComboboxItemIndicator(h).class(selectIndicatorClass).children(
          Icon(h, CheckIcon)
        )
      )
  )
