import { Icon } from "@/registry/new-york/lib/icon"
import { Minimize2Icon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogTitle,
  DialogTrigger
} from "@/registry/new-york/ui/dialog"
import type { Html } from "effect/ui/html"
import { DialogContent } from "ui-effect-sdk/dialog"

/**
 * A picture that opens over the page when pressed, and closes with another
 * press or Escape. `large` is a bigger file, fetched once it's opened.
 * Your Model says whether it's open:
 *
 * `ImageZoom(h, { src: "/plan.png", alt: "Floor plan" }).pipe(Dialog.open(model.open, (open) => Message.ToggledPlan({ open })))`
 *
 * Register its elements once: `import "@ui-sdk/web/dialog"`.
 */
export const ImageZoom = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly src: string
    readonly alt: string
    readonly large?: string | undefined
    readonly class?: string | undefined
  }
) =>
  Dialog(h).children(
    DialogTrigger(h)(
      h.button
        .attrs({ type: "button", "aria-label": `Enlarge: ${options.alt}` })
        .class(
          cn(
            "focus-visible:ring-ring/50 block w-full cursor-zoom-in overflow-hidden rounded-xl outline-none focus-visible:ring-3",
            options.class
          )
        )
        .children(
          h.img.attrs({ src: options.src, alt: "" }).class(
            "block h-auto w-full"
          )
        )
    ),
    DialogBackdrop(h, { class: "bg-background/90" }),
    DialogContent(h).class(
      "fixed inset-0 z-50 m-0 block size-full max-h-none max-w-none transition-[opacity,scale] duration-200 outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-starting-style:scale-90 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden"
    ).children(
      DialogTitle(h, { class: "sr-only" }).children(options.alt),
      // One button the size of the page, so a press anywhere puts it back.
      DialogClose(h)(
        h.button
          .attrs({ type: "button", "aria-label": "Minimize" })
          .class(
            "group/image-zoom relative grid size-full cursor-zoom-out place-items-center p-5 outline-none"
          )
          .children(
            // `loading` goes first, so it's read before the fetch begins.
            h.img.attrs({
              loading: "lazy",
              src: options.large ?? options.src,
              alt: ""
            }).class("size-full min-h-0 rounded-xl object-contain"),
            h.span.class(
              "bg-background text-foreground group-focus-visible/image-zoom:ring-ring/50 absolute end-4 top-4 grid size-8 place-items-center rounded-full border shadow-sm group-focus-visible/image-zoom:ring-3"
            ).children(Icon(h, Minimize2Icon, { class: "size-4" }))
          )
      )
    )
  )

/** `Dialog.open` binds it to the Model. */
export { Dialog }
