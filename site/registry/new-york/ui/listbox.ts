import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import {
  selectIndicatorClass,
  selectItemClass
} from "@/registry/new-york/ui/select"
import type { Html } from "effect/ui/html"
import {
  Listbox as ListboxElement,
  ListboxGroup as ListboxGroupElement,
  ListboxGroupLabel,
  ListboxItem as ListboxItemElement,
  ListboxItemIndicator
} from "ui-effect-sdk/listbox"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A list with every option on screen. With `multiple`, its value is a list:
 * `Listbox(h).attr("aria-label", "Country").pipe(ListboxElement.value(Country, model.country, (country) => Message.ChoseCountry({ country })))`.
 * Register its elements once: `import "@ui-sdk/web/listbox"`.
 */
export const Listbox = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  ListboxElement(h).class(
    cn(
      "flex w-full flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-lg border p-1 outline-none data-disabled:opacity-50",
      options.class
    )
  )

/** Options under a `ListboxLabel`, which names the group. */
export const ListboxGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  ListboxGroupElement(h).class(cn("flex flex-col gap-0.5", options.class))

export const ListboxLabel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  ListboxGroupLabel(h).class(
    cn(
      "text-muted-foreground block px-2 py-1 text-xs font-medium select-none",
      options.class
    )
  )

/** An option, with a check while it's chosen: `ListboxItem(h).attr("value", "ie").children("Ireland")`. */
export const ListboxItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  ListboxItemElement(h).class(
    cn(
      selectItemClass,
      "data-selected:bg-accent data-selected:text-accent-foreground focus-visible:ring-ring/50 py-1.5 ps-2 focus-visible:ring-2",
      options.class
    )
  ).forward((item) =>
    item.children(
      ListboxItemIndicator(h).class(selectIndicatorClass).children(
        Icon(h, CheckIcon)
      )
    )
  )

/** The binding: `ListboxElement.value` ties the choice to the Model. */
export { ListboxElement }
