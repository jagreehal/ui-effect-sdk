import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  LockIcon,
  PanelLeftIcon,
  PlusIcon,
  RotateCwIcon,
  UploadIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** The window: `Safari(h).children(SafariToolbar(h, { url: "example.com" }), SafariScreen(h).children(...))`. */
export const Safari = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "bg-card text-card-foreground @container/safari w-full max-w-2xl overflow-hidden rounded-xl border shadow-lg",
        options.class
      )
    )
    .attr("data-slot", "safari")

/**
 * The window buttons and the address. It's a picture, hidden from screen
 * readers, so say the address beside it when it matters. `simple` drops the
 * icons, as a narrow window does on its own.
 */
export const SafariToolbar = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly url: string
    readonly simple?: boolean | undefined
  }
) => {
  const icons = options.simple === true ? "hidden" : "hidden @md/safari:flex"

  return h.div
    .class(
      cn(
        "text-muted-foreground flex h-11 items-center gap-3 border-b px-4 [&_svg]:size-4 [&_svg]:shrink-0",
        options.class
      )
    )
    .attrs({ "aria-hidden": "true", "data-slot": "safari-toolbar" })
    .children(
      h.div.class("flex gap-1.5 *:size-2.5 *:rounded-full").children(
        h.span.class("bg-foreground/20"),
        h.span.class("bg-foreground/20"),
        h.span.class("bg-foreground/20")
      ),
      h.div.class(cn(icons, "gap-3 rtl:[&_svg]:-scale-x-100")).children(
        Icon(h, PanelLeftIcon),
        Icon(h, ChevronLeftIcon),
        Icon(h, ChevronRightIcon, { class: "opacity-50" })
      ),
      h.div
        .class(
          "bg-muted relative flex h-7 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-8 text-xs"
        )
        .children(
          Icon(h, LockIcon, { class: "size-3" }),
          h.span.class("truncate").children(options.url),
          Icon(h, RotateCwIcon, { class: "absolute end-2.5 size-3" })
        ),
      h.div.class(cn(icons, "gap-3")).children(
        Icon(h, UploadIcon),
        Icon(h, PlusIcon),
        Icon(h, CopyIcon)
      )
    )
}

/**
 * What the window shows, 16 by 10 unless a class such as `aspect-video` says
 * otherwise: an `<img>` or a `<video controls>`, cropped from the top, or a
 * live page. Add `.attr("inert", "")` when the page is only an illustration.
 */
export const SafariScreen = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "bg-background text-foreground aspect-16/10 overflow-hidden [&>:is(img,video)]:size-full [&>:is(img,video)]:object-cover [&>:is(img,video)]:object-top",
        options.class
      )
    )
    .attr("data-slot", "safari-screen")
