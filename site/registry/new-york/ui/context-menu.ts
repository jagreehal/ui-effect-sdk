import { cn } from "@/registry/new-york/lib/utils"
import { Effect, Stream } from "effect"
import { Mount } from "effect/ui"
import type { Html } from "effect/ui/html"
import { MenuContextTrigger } from "ui-effect-sdk/menu"

export {
  DropdownMenu as ContextMenu,
  DropdownMenuCheckboxItem as ContextMenuCheckboxItem,
  DropdownMenuContent as ContextMenuContent,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuRadioGroup as ContextMenuRadioGroup,
  DropdownMenuRadioItem as ContextMenuRadioItem,
  DropdownMenuSeparator as ContextMenuSeparator,
  DropdownMenuShortcut as ContextMenuShortcut,
  DropdownMenuSub as ContextMenuSub,
  DropdownMenuSubContent as ContextMenuSubContent,
  DropdownMenuSubTrigger as ContextMenuSubTrigger,
  MenuCheckboxItemElement
} from "@/registry/new-york/ui/dropdown-menu"

const askForMenu = (event: KeyboardEvent): void => {
  if (event.key === "F10" && event.shiftKey) {
    event.preventDefault()
    event.target?.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
    )
  }
}

/** On a Mac no browser turns Shift+F10 into a `contextmenu` event, which is what ui-sdk listens for. */
const MenuKeys = Mount.makeStream(
  "ContextMenu/MenuKeys",
  {},
  (node: HTMLElement) =>
    Stream.callback<never>(() =>
      Effect.acquireRelease(
        Effect.sync(() => node.addEventListener("keydown", askForMenu)),
        () => Effect.sync(() => node.removeEventListener("keydown", askForMenu))
      )
    )
)

/**
 * The area whose menu opens at the pointer, on a right-click, a long press or Shift+F10:
 * `ContextMenu(h).children(ContextMenuTrigger(h).children("Right-click here"), ContextMenuContent(h).children(...))`.
 * The menu's parts are the dropdown menu's. Register its elements once: `import "@ui-sdk/web/menu"`.
 */
export const ContextMenuTrigger = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  MenuContextTrigger(h).class(
    cn(
      "focus-visible:ring-ring/50 block outline-none select-none focus-visible:ring-3",
      options.class
    )
  ).attr("tabindex", "0").onMount(MenuKeys())
