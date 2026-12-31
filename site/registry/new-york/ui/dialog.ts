import { Icon } from "@/registry/new-york/lib/icon"
import { XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"
import {
  Dialog,
  DialogBackdrop as DialogBackdropElement,
  DialogClose,
  DialogContent as DialogContentElement,
  DialogDescription as DialogDescriptionElement,
  DialogTitle as DialogTitleElement,
  DialogTrigger
} from "ui-effect-sdk/dialog"

/** `Dialog.open` binds it to the Model. Register its elements once: `import "@ui-sdk/web/dialog"`. */
export { Dialog, DialogClose, DialogTrigger }

interface ClassOption {
  readonly class?: string | undefined
}

/** The dimmed page behind an overlay. Put it before the content. */
export const DialogBackdrop = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  DialogBackdropElement(h).class(
    cn(
      "fixed inset-0 z-50 block bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** The window, centered in the viewport. */
export const DialogContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  DialogContentElement(h).class(
    cn(
      "bg-popover text-popover-foreground ring-foreground/10 fixed top-1/2 left-1/2 z-50 m-0 grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto overscroll-contain rounded-xl p-4 text-sm shadow-lg ring-1 outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none sm:max-w-sm not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** The X in the corner. */
export const DialogCloseButton = <Msg>(h: Html.H<Msg>) =>
  DialogClose(h)(
    Button(h, {
      variant: "ghost",
      size: "icon-sm",
      class: "absolute end-2 top-2"
    }).attr("aria-label", "Close")
      .children(Icon(h, XIcon))
  )

export const DialogHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex flex-col gap-1.5", options.class))

export const DialogFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", options.class)
  )

/** Names the dialog for screen readers. */
export const DialogTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  DialogTitleElement(h).class(
    cn("block text-base leading-none font-medium", options.class)
  )

export const DialogDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  DialogDescriptionElement(h).class(
    cn("text-muted-foreground block text-sm", options.class)
  )
