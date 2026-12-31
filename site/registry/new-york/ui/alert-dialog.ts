import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  AlertDialog,
  AlertDialogBackdrop as AlertDialogBackdropElement,
  AlertDialogClose,
  AlertDialogContent as AlertDialogContentElement,
  AlertDialogDescription as AlertDialogDescriptionElement,
  AlertDialogTitle as AlertDialogTitleElement,
  AlertDialogTrigger
} from "ui-effect-sdk/alert-dialog"

/**
 * `AlertDialog.open` binds it to the Model. `AlertDialogClose` wraps each answer's button; an
 * answer that takes a while is a plain button, and `update` closes the dialog when it's done.
 * Register its elements once: `import "@ui-sdk/web/alert-dialog"`.
 */
export { AlertDialog, AlertDialogClose, AlertDialogTrigger }

interface ClassOption {
  readonly class?: string | undefined
}

/** The dimmed page behind the question. Put it before the content. */
export const AlertDialogBackdrop = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  AlertDialogBackdropElement(h).class(
    cn(
      "fixed inset-0 z-50 block bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** The window, centered. `size: "sm"` narrows it and gives both answers half the width. */
export const AlertDialogContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly size?: "default" | "sm" | undefined } = {}
) =>
  AlertDialogContentElement(h).class(
    cn(
      "group/alert-dialog bg-popover text-popover-foreground ring-foreground/10 fixed top-1/2 left-1/2 z-50 m-0 grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto overscroll-contain rounded-xl p-4 text-sm shadow-lg ring-1 outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
      options.size === "sm" ? "sm:max-w-xs" : "sm:max-w-sm",
      options.class
    )
  ).attr("data-size", options.size ?? "default")

/** The icon, title and description. Centered when small. */
export const AlertDialogHeader = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "grid gap-1.5 group-data-[size=sm]/alert-dialog:justify-items-center group-data-[size=sm]/alert-dialog:text-center",
      options.class
    )
  )

/** An icon above the title. */
export const AlertDialogMedia = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "bg-muted mb-1 grid size-10 place-items-center rounded-md [&_svg:not([class*='size-'])]:size-5",
      options.class
    )
  )

/** The answers, on a tinted strip. */
export const AlertDialogFooter = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "bg-muted/50 -mx-4 -mb-4 flex flex-col-reverse gap-2 border-t p-4 group-data-[size=sm]/alert-dialog:grid group-data-[size=sm]/alert-dialog:grid-cols-2 sm:flex-row sm:justify-end",
      options.class
    )
  )

/** The question. It names the dialog for screen readers. */
export const AlertDialogTitle = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  AlertDialogTitleElement(h).class(
    cn("block text-base font-medium", options.class)
  )

/** What happens on a yes. */
export const AlertDialogDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  AlertDialogDescriptionElement(h).class(
    cn("text-muted-foreground block text-pretty", options.class)
  )
