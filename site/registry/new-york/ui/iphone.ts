import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The phone's body and its side buttons. A width class is all it needs, since
 * everything on it scales: `Iphone(h, { class: "w-48" }).children(IphoneScreen(h).children(...))`.
 */
export const Iphone = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "bg-muted relative aspect-[9/18.8] w-64 max-w-full rounded-[18%/8.6%] border shadow-lg",
        "before:bg-border before:absolute before:-left-[1.2%] before:top-[19%] before:h-[17%] before:w-[1.2%] before:rounded-l-sm before:mask-[linear-gradient(black_18%,transparent_18%_32%,black_32%_62%,transparent_62%_70%,black_70%)]",
        "after:bg-border after:absolute after:-right-[1.2%] after:top-[27%] after:h-[11%] after:w-[1.2%] after:rounded-r-sm",
        options.class
      )
    )
    .attr("data-slot", "iphone")

/**
 * What's on the phone, under its island: an `<img>` or a `<video controls>`,
 * which fill it, or markup. Add `.attr("inert", "")` when the markup is only
 * an illustration.
 */
export const IphoneScreen = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div
    .class(
      cn(
        "bg-background text-foreground absolute inset-x-[4%] inset-y-[1.9%] overflow-hidden rounded-[15.5%/7.4%] [&>:is(img,video)]:size-full [&>:is(img,video)]:object-cover",
        "after:pointer-events-none after:absolute after:inset-x-0 after:top-[1.6%] after:z-10 after:mx-auto after:h-[3.8%] after:w-[31%] after:rounded-full after:bg-black",
        options.class
      )
    )
    .attr("data-slot", "iphone-screen")
