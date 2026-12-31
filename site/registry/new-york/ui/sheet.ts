import { Icon } from "@/registry/new-york/lib/icon"
import { XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from "ui-effect-sdk/dialog"

/** A dialog on an edge. `Sheet.open` binds it to the Model. Register its elements once: `import "@ui-sdk/web/dialog"`. */
export {
  Dialog as Sheet,
  DialogClose as SheetClose,
  DialogTrigger as SheetTrigger
}

interface ClassOption {
  readonly class?: string | undefined
}

/** The dimmed page behind the sheet. Put it before the content. */
export { DialogBackdrop as SheetBackdrop } from "@/registry/new-york/ui/dialog"

const sides = {
  start:
    "inset-y-0 start-0 end-auto h-dvh w-3/4 border-e sm:max-w-sm data-ending-style:-translate-x-10 data-starting-style:-translate-x-10 rtl:data-ending-style:translate-x-10 rtl:data-starting-style:translate-x-10",
  end:
    "inset-y-0 end-0 start-auto h-dvh w-3/4 border-s sm:max-w-sm data-ending-style:translate-x-10 data-starting-style:translate-x-10 rtl:data-ending-style:-translate-x-10 rtl:data-starting-style:-translate-x-10",
  top:
    "inset-x-0 top-0 bottom-auto max-h-[80dvh] w-full border-b data-ending-style:-translate-y-10 data-starting-style:-translate-y-10",
  bottom:
    "inset-x-0 bottom-0 top-auto max-h-[80dvh] w-full border-t pb-[env(safe-area-inset-bottom)] data-ending-style:translate-y-10 data-starting-style:translate-y-10"
} as const

export type SheetSide = keyof typeof sides

/** The panel, on the `end` edge unless `side` says otherwise. */
export const SheetContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly side?: SheetSide | undefined } = {}
) =>
  DialogContent(h).class(
    cn(
      "bg-popover text-popover-foreground fixed z-50 m-0 flex max-w-none flex-col overflow-y-auto overscroll-contain text-sm shadow-lg outline-none transition-[opacity,translate] duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      sides[options.side ?? "end"],
      options.class
    )
  )

/** The X in the corner. */
export const SheetCloseButton = <Msg>(h: Html.H<Msg>) =>
  DialogClose(h)(
    Button(h, {
      variant: "ghost",
      size: "icon-sm",
      class: "absolute end-3 top-3"
    }).attr("aria-label", "Close").children(Icon(h, XIcon))
  )

export const SheetHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex flex-col gap-1 p-4 pe-12", options.class))

/** What scrolls between the header and the footer. */
export const SheetBody = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "grid min-h-0 content-start gap-4 overflow-y-auto overscroll-contain p-4 pt-1",
      options.class
    )
  )

/** The buttons, at the far end of the sheet. */
export const SheetFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("mt-auto flex flex-col gap-2 p-4", options.class))

/** Names the sheet for screen readers. */
export const SheetTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  DialogTitle(h).class(cn("block text-base font-medium", options.class))

export const SheetDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  DialogDescription(h).class(
    cn("text-muted-foreground block text-sm", options.class)
  )
