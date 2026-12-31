import { Icon } from "@/registry/new-york/lib/icon"
import {
  CheckIcon,
  ChevronRightIcon,
  CircleIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Schema } from "effect"
import { Html } from "effect/ui/html"
import {
  Menu,
  MenuCheckboxItem as MenuCheckboxItemElement,
  MenuContent as MenuContentElement,
  MenuGroup,
  MenuGroupLabel,
  MenuItem as MenuItemElement,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem as MenuRadioItemElement,
  MenuSeparator as MenuSeparatorElement,
  MenuShortcut,
  MenuSub,
  MenuSubContent as MenuSubContentElement,
  MenuSubTrigger as MenuSubTriggerElement,
  MenuTrigger
} from "ui-effect-sdk/menu"

interface ClassOption {
  readonly class?: string | undefined
}

const menuContentClass =
  "bg-popover text-popover-foreground ring-foreground/10 z-50 rounded-lg shadow-md ring-1 outline-none origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none block max-h-(--available-height) min-w-32 overflow-x-hidden overflow-y-auto overscroll-contain p-1 not-[:defined]:hidden [&[hidden]]:hidden"

export const menuItemClass =
  "focus:bg-accent focus:text-accent-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[destructive]:text-destructive data-[destructive]:data-highlighted:bg-destructive/10 data-[destructive]:data-highlighted:text-destructive [&[destructive]]:text-destructive"

/**
 * The menu. `action` carries the chosen item's `value`:
 * `DropdownMenu(h).on("action", ({ value }) => Message.ChoseAction({ value }))`.
 * Bind `Menu.open` when the Model should know it's open.
 * Register its elements once: `import "@ui-sdk/web/menu"`.
 */
export const DropdownMenu = Html.customElement({
  tag: Menu.tag,
  properties: Menu.properties,
  events: { ...Menu.events, action: Schema.Struct({ value: Schema.String }) }
})

export {
  Menu,
  MenuCheckboxItemElement,
  MenuGroup as DropdownMenuGroup,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuSub as DropdownMenuSub,
  MenuTrigger as DropdownMenuTrigger
}

export const DropdownMenuContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => MenuContentElement(h).class(cn(menuContentClass, options.class))

export const DropdownMenuSubContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => MenuSubContentElement(h).class(cn(menuContentClass, options.class))

/** One action: `DropdownMenuItem(h).attr("value", "copy").children("Copy")`. `.attr("destructive", "")` reddens it. */
export const DropdownMenuItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => MenuItemElement(h).class(cn(menuItemClass, options.class))

/** The row that opens a submenu, with its chevron. */
export const DropdownMenuSubTrigger = <Msg>(
  h: Html.H<Msg>,
  ...children: ReadonlyArray<string>
) =>
  MenuSubTriggerElement(h).class(cn(menuItemClass, "data-open:bg-accent"))
    .children(
      ...children,
      Icon(h, ChevronRightIcon, { class: "ms-auto size-4 rtl:rotate-180" })
    )

const checkable = cn(menuItemClass, "ps-7")
const indicator = "absolute start-1.5 grid size-4 place-items-center"

/** A row that ticks. Bind it: `.pipe(MenuCheckboxItemElement.checked(model.on, ...))`. */
export const DropdownMenuCheckboxItem = <Msg>(
  h: Html.H<Msg>,
  ...children: ReadonlyArray<string>
) =>
  MenuCheckboxItemElement(h).class(checkable).children(
    MenuItemIndicator(h).class(indicator).children(Icon(h, CheckIcon)),
    ...children
  )

/** One choice in a `DropdownMenuRadioGroup`. */
export const DropdownMenuRadioItem = <Msg>(
  h: Html.H<Msg>,
  ...children: ReadonlyArray<string>
) =>
  MenuRadioItemElement(h).class(checkable).children(
    MenuItemIndicator(h).class(indicator).children(
      Icon(h, CircleIcon, { class: "size-2 fill-current" })
    ),
    ...children
  )

export const DropdownMenuLabel = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  MenuGroupLabel(h).class(
    cn(
      "text-muted-foreground block px-1.5 py-1 text-xs font-medium",
      options.class
    )
  )

export const DropdownMenuSeparator = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  MenuSeparatorElement(h).class(
    cn("bg-border -mx-1 my-1 block h-px", options.class)
  )

/** The keys beside an action: `DropdownMenuShortcut(h).children("⇧⌘P")`. It only shows them; handle them with `HtmlSubscription.shortcuts`. */
export const DropdownMenuShortcut = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  MenuShortcut(h).class(
    cn(
      "text-muted-foreground ms-auto ps-4 text-xs tracking-widest",
      options.class
    )
  )
