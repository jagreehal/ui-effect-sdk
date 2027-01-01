import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The phone's body. A width class is all it needs, since everything on it
 * scales: `Android(h, { class: "w-48" }).children(AndroidScreen(h).children(...))`.
 */
export const Android = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "bg-muted relative aspect-[9/19.5] w-64 max-w-full rounded-[11%/5%] border shadow-lg",
        "before:bg-border before:absolute before:-end-[1.2%] before:top-[24%] before:h-[11%] before:w-[1.2%] before:rounded-e-sm",
        "after:bg-border after:absolute after:-end-[1.2%] after:top-[39%] after:h-[6%] after:w-[1.2%] after:rounded-e-sm",
        options.class
      )
    )
    .attr("data-slot", "android")

/**
 * What's on the phone, under its camera: an `<img>` or a `<video controls>`,
 * which fill it, or markup. Add `.attr("inert", "")` when the markup is only
 * an illustration.
 */
export const AndroidScreen = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div
    .class(
      cn(
        "bg-background text-foreground absolute inset-x-[2.6%] inset-y-[1.2%] overflow-hidden rounded-[9%/4.2%] [&>:is(img,video)]:size-full [&>:is(img,video)]:object-cover",
        "after:pointer-events-none after:absolute after:start-1/2 after:top-[1.4%] after:z-10 after:aspect-square after:w-[4.6%] after:-translate-x-1/2 after:rounded-full after:bg-black after:ring-1 after:ring-white/15 rtl:after:translate-x-1/2",
        options.class
      )
    )
    .attr("data-slot", "android-screen")
