import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { MenuTrigger } from "ui-effect-sdk/menu"
import { Menubar as MenubarElement } from "ui-effect-sdk/menubar"

export {
  DropdownMenu as MenubarMenu,
  DropdownMenuCheckboxItem as MenubarCheckboxItem,
  DropdownMenuContent as MenubarContent,
  DropdownMenuGroup as MenubarGroup,
  DropdownMenuItem as MenubarItem,
  DropdownMenuLabel as MenubarLabel,
  DropdownMenuRadioGroup as MenubarRadioGroup,
  DropdownMenuRadioItem as MenubarRadioItem,
  DropdownMenuSeparator as MenubarSeparator,
  DropdownMenuShortcut as MenubarShortcut,
  DropdownMenuSub as MenubarSub,
  DropdownMenuSubContent as MenubarSubContent,
  DropdownMenuSubTrigger as MenubarSubTrigger,
  MenuCheckboxItemElement
} from "@/registry/new-york/ui/dropdown-menu"

/**
 * A row of menus: `Menubar(h).attr("aria-label", "Main").children(MenubarMenu(h).children(MenubarTrigger(h, "File"), MenubarContent(h).children(...)))`.
 * Each menu's parts are the dropdown menu's. Register its elements once:
 * `import "@ui-sdk/web/menubar"` and `import "@ui-sdk/web/menu"`.
 */
export const Menubar = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  MenubarElement(h).class(
    cn(
      "flex h-8 w-fit items-center gap-0.5 rounded-lg border p-[3px]",
      options.class
    )
  )

/** The word in the bar that opens a menu. */
export const MenubarTrigger = <Msg>(h: Html.H<Msg>, label: string) =>
  MenuTrigger(h)(
    h.button
      .class(
        "hover:bg-muted focus-visible:ring-ring/50 data-open:bg-accent data-open:text-accent-foreground flex h-full items-center rounded-md px-2 text-sm font-medium outline-none select-none focus-visible:ring-2"
      )
      .attr("type", "button")
      .children(label)
  )
