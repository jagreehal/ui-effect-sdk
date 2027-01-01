// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Component } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { ToastData, ToastItem } from "effect/ui/kit"
import { ToastProvider } from "effect/ui/kit"

/**
 * Keeps the toasts, their timers and the stack. Render it once near the root of the app,
 * with the app and a `Toaster` in its `view`:
 * `ToastProvider(h, { view: (toasts) => h.div(App(h, {}), Toaster(h, toasts)) })`.
 * Any `update` below it posts with `$.send(ToastProvider, toast({ id: "saved", title: "Saved" }))`.
 */
export { ToastProvider }

/**
 * The request that shows a toast. The sender picks the `id`, so it can change or close it later.
 * `type` picks the icon: `success`, `info`, `warning`, `error`, or `loading`, which stays until
 * `updateToast` changes it.
 */
export const toast = (data: ToastData) => ({
  _tag: "RequestedAdd" as const,
  toast: data
})

/** Changes a toast that shows: `$.send(ToastProvider, updateToast({ id, type: "success", title: "Sent" }))`. */
export const updateToast = (changes: ToastData) => ({
  _tag: "RequestedUpdate" as const,
  ...changes
})

/** Closes a toast: `$.send(ToastProvider, dismissToast(id))`. */
export const dismissToast = (id: string) => ({
  _tag: "RequestedClose" as const,
  id
})

const icons = new Map([
  ["success", CircleCheckIcon],
  ["info", InfoIcon],
  ["warning", TriangleAlertIcon],
  ["error", OctagonXIcon],
  ["loading", Loader2Icon]
])

export interface ToastAction<Msg> {
  readonly label: string
  readonly onPress: Msg
}

const viewportClass =
  "text-popover-foreground fixed inset-auto end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] m-0 w-90 max-w-[calc(100vw-2rem)] overflow-visible border-0 bg-transparent p-0 outline-none"

// The front toast in full, the ones behind it peeking 14px above, and all of
// them in a column while the pointer or focus is on the stack.
const toastClass = cn(
  "bg-popover text-popover-foreground focus-visible:ring-ring/50 absolute end-0 bottom-0 w-full rounded-xl border text-sm shadow-lg outline-none [overflow-wrap:anywhere] focus-visible:ring-3",
  "[--gap:14px] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(-1*var(--toast-offset-y)-var(--toast-index)*var(--gap))]",
  "z-[calc(1000-var(--toast-index))] h-(--height) data-expanded:h-(--toast-height)",
  "[transform:translateY(calc(var(--toast-index)*-1*var(--gap)))_scale(calc(1-var(--toast-index)*0.05))] data-expanded:[transform:translateY(var(--offset-y))]",
  "data-starting-style:[transform:translateY(100%)]! data-starting-style:opacity-0",
  "data-ending-style:[transform:translateY(100%)]! data-ending-style:opacity-0",
  "data-limited:pointer-events-none data-limited:opacity-0",
  "[transition:transform_400ms,opacity_400ms,height_400ms] motion-reduce:transition-none",
  // Bridges the gap to the next toast, so the pointer doesn't leave the stack.
  "after:absolute after:start-0 after:top-full after:h-[calc(var(--gap)+1px)] after:w-full"
)

/**
 * Draws the toasts in the corner. `action` gives a toast its button:
 * `Toaster(h, toasts, { action: ({ id }) => id === "archived" ? { label: "Undo", onPress: Message.ClickedUndo() } : undefined })`.
 * Its message goes to the component that draws the `Toaster`, and pressing it closes the toast.
 */
export const Toaster = <Msg>(
  h: Html.H<Msg>,
  parts: Component.Headless.Parts<typeof ToastProvider>,
  options: {
    readonly class?: string | undefined
    readonly action?:
      | ((toast: ToastItem) => ToastAction<NoInfer<Msg>> | undefined)
      | undefined
  } = {}
) =>
  parts
    .viewport(h.div.class(cn(viewportClass, options.class)))
    .children(
      parts.toasts.map((item) => {
        const icon = icons.get(item.type ?? "")
        const action = options.action?.(item)

        return parts.root({ element: h.div.class(toastClass), toast: item })
          .children(
            parts.content({
              element: h.div.class(
                "flex h-full items-center gap-2.5 p-3 ps-4 transition-opacity duration-400 data-behind:pointer-events-none data-behind:opacity-0 data-expanded:pointer-events-auto data-expanded:opacity-100 motion-reduce:transition-none"
              ),
              toast: item
            }).children(
              icon !== undefined &&
                Icon(h, icon, {
                  class: cn(
                    "size-4 shrink-0",
                    item.type === "loading" &&
                      "animate-spin motion-reduce:animate-none"
                  )
                }),
              h.div.class("min-w-0 flex-1").children(
                item.title !== undefined &&
                  parts.title({
                    element: h.div.class("font-medium"),
                    toast: item
                  }).children(item.title),
                item.description !== undefined &&
                  parts.description({
                    element: h.div.class("text-muted-foreground"),
                    toast: item
                  }).children(item.description)
              ),
              action !== undefined &&
                parts.action({
                  element: parts.close({
                    element: h.button.class(
                      "bg-primary text-primary-foreground focus-visible:ring-ring/50 h-7 shrink-0 cursor-pointer rounded-md px-2.5 text-xs font-medium outline-none focus-visible:ring-3"
                    ),
                    toast: item
                  }),
                  toast: item
                }).on("click", action.onPress).children(action.label),
              parts.close({
                element: h.button.class(
                  "text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/50 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md outline-none focus-visible:ring-3"
                ),
                toast: item
              }).attr("aria-label", "Close").children(
                Icon(h, XIcon, { class: "size-4" })
              )
            )
          )
      })
    )
