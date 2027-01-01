// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import { inputClass } from "@/registry/new-york/ui/input"
import { selectItemClass } from "@/registry/new-york/ui/select"
import type { Html } from "effect/ui/html"
import {
  Autocomplete,
  AutocompleteContent as AutocompleteContentElement,
  AutocompleteEmpty as AutocompleteEmptyElement,
  AutocompleteInput,
  AutocompleteItem as AutocompleteItemElement,
  AutocompleteList
} from "ui-effect-sdk/autocomplete"

/**
 * Any text is an answer, and the list only suggests:
 * `Autocomplete.text(h, { input: AutocompleteControl(h), value: model.city, onChange: (city) => Message.TypedCity({ city }), children: (input) => [AutocompleteInput(h)(input), AutocompleteContent(h).children(AutocompleteList(h)(AutocompleteItem(h).attr("value", "Lisbon").children("Lisbon")))] })`.
 * Register its elements once: `import "@ui-sdk/web/autocomplete"`.
 */
export { Autocomplete, AutocompleteInput, AutocompleteList }

interface ClassOption {
  readonly class?: string | undefined
}

/** The styled native `<input>`, for `Autocomplete.text`. */
export const AutocompleteControl = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.input.class(cn(inputClass, options.class))

/** The suggestions, as wide as the field. */
export const AutocompleteContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  AutocompleteContentElement(h).class(
    cn(
      "bg-popover text-popover-foreground ring-foreground/10 z-50 block max-h-[min(18rem,var(--available-height))] w-(--anchor-width) scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg p-1 shadow-md ring-1 outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** Shows while nothing matches. */
export const AutocompleteEmpty = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  AutocompleteEmptyElement(h).class(
    cn(
      "text-muted-foreground block py-2 text-center text-sm empty:hidden not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** A suggestion, which puts its text in the field: `AutocompleteItem(h).attr("value", "Lisbon").children("Lisbon")`. */
export const AutocompleteItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  AutocompleteItemElement(h).class(
    cn(selectItemClass, "pe-1.5", options.class)
  )
