import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Drawer,
  DrawerBackdrop as DrawerBackdropElement,
  DrawerClose,
  DrawerContent as DrawerContentElement,
  DrawerDescription as DrawerDescriptionElement,
  DrawerTitle as DrawerTitleElement,
  DrawerTrigger
} from "ui-effect-sdk/drawer"

/**
 * `Drawer.open` binds it to the Model. `Drawer(h).attr("side", "right")` picks the edge, the
 * bottom otherwise. Register its elements once: `import "@ui-sdk/web/drawer"`.
 */
export { Drawer, DrawerClose, DrawerTrigger }

interface ClassOption {
  readonly class?: string | undefined
}

/** The dimmed page behind the drawer. It fades as the drawer is dragged. */
export const DrawerBackdrop = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  DrawerBackdropElement(h).class(
    cn(
      "fixed inset-0 z-50 block bg-black/50 not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/**
 * The panel. ui-sdk moves it, so leave its `translate` alone. The strip past its edge
 * keeps the page covered when a drag pulls it further out.
 */
export const DrawerContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  DrawerContentElement(h).class(
    cn(
      "group/drawer bg-popover text-popover-foreground relative flex max-h-[85dvh] w-full flex-col text-sm shadow-lg outline-none after:absolute after:bg-inherit data-dragging:select-none not-[:defined]:hidden [&[hidden]]:hidden",
      "data-[side=bottom]:mx-auto data-[side=bottom]:h-fit data-[side=bottom]:max-w-lg data-[side=bottom]:rounded-t-xl data-[side=bottom]:border-t data-[side=bottom]:pb-[env(safe-area-inset-bottom)] data-[side=bottom]:after:inset-x-0 data-[side=bottom]:after:top-full data-[side=bottom]:after:h-24",
      "data-[side=top]:mx-auto data-[side=top]:h-fit data-[side=top]:max-w-lg data-[side=top]:rounded-b-xl data-[side=top]:border-b data-[side=top]:after:inset-x-0 data-[side=top]:after:bottom-full data-[side=top]:after:h-24",
      "data-[side=left]:h-full data-[side=left]:max-h-none data-[side=left]:max-w-[min(85vw,24rem)] data-[side=left]:border-r data-[side=left]:after:inset-y-0 data-[side=left]:after:right-full data-[side=left]:after:w-24",
      "data-[side=right]:h-full data-[side=right]:max-h-none data-[side=right]:max-w-[min(85vw,24rem)] data-[side=right]:border-l data-[side=right]:after:inset-y-0 data-[side=right]:after:left-full data-[side=right]:after:w-24",
      options.class
    )
  )

/** The grip that shows the drawer can be dragged. A drag works from anywhere on it. */
export const DrawerGrip = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "bg-muted-foreground/30 mx-auto mt-3 h-1.5 w-20 shrink-0 rounded-full",
      options.class
    )
  ).attr("aria-hidden", "true")

export const DrawerHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "flex shrink-0 flex-col gap-1 p-4 group-data-[side=bottom]/drawer:text-center",
      options.class
    )
  )

/** What scrolls between the header and the footer. */
export const DrawerBody = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn("min-h-0 overflow-y-auto overscroll-contain px-4 py-1", options.class)
  )

export const DrawerFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn("mt-auto flex shrink-0 flex-col gap-2 p-4", options.class)
  )

/** Names the drawer for screen readers. */
export const DrawerTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  DrawerTitleElement(h).class(cn("block text-base font-medium", options.class))

export const DrawerDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  DrawerDescriptionElement(h).class(
    cn("text-muted-foreground block", options.class)
  )
