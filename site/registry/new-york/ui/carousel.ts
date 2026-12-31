import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronLeftIcon,
  ChevronRightIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"
import {
  Carousel,
  CarouselContent as CarouselContentElement,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem as CarouselItemElement,
  CarouselNext as CarouselNextElement,
  CarouselPrevious as CarouselPreviousElement,
  CarouselViewport
} from "ui-effect-sdk/carousel"

/** `Carousel.page` binds it to the Model. Register its elements once: `import "@ui-sdk/web/carousel"`. */
export { Carousel }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The carousel, with room beside the slides for its arrows from `sm` up:
 * `CarouselRoot(h).attr("aria-label", "Plans").pipe(Carousel.page(model.page, (page) => Message.ShowedPage({ page }))).children(CarouselContent(h).children(...), CarouselPrevious(h), CarouselNext(h))`.
 */
export const CarouselRoot = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Carousel(h).class(
    cn(
      "relative grid w-full max-w-xs grid-cols-1 gap-3 sm:max-w-sm sm:px-12",
      options.class
    )
  )

/** The row of slides. People can swipe it, drag it or use the arrow keys. */
export const CarouselContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  CarouselContentElement(h).class(cn("flex gap-4", options.class)).forward((
    content
  ) =>
    CarouselViewport(h).class(
      "block min-w-0 rounded-xl [scrollbar-width:none] focus-visible:ring-ring/50 outline-none focus-visible:ring-3"
    ).children(content)
  )

/** One slide, as wide as the row. A `basis-*` class makes it narrower. */
export const CarouselItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CarouselItemElement(h).class(
    cn("block min-w-0 shrink-0 grow-0 basis-full", options.class)
  )

const arrow = <Msg>(
  h: Html.H<Msg>,
  { class: className, icon, label }: ClassOption & {
    readonly icon: IconData
    readonly label: string
  }
) =>
  Button(h, {
    variant: "outline",
    size: "icon",
    class: cn(
      "absolute top-1/2 -translate-y-1/2 rounded-full active:not-aria-[haspopup]:-translate-y-1/2 max-sm:hidden",
      className
    )
  })
    .attr("aria-label", label)
    .children(Icon(h, icon, { class: "size-4 rtl:rotate-180" }))

/** Goes back. Hidden below `sm`, where people swipe. */
export const CarouselPrevious = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  CarouselPreviousElement(h)(
    arrow(h, {
      icon: ChevronLeftIcon,
      label: "Previous slide",
      class: cn("start-0", options.class)
    })
  )

/** Goes on. Hidden below `sm`, where people swipe. */
export const CarouselNext = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CarouselNextElement(h)(
    arrow(h, {
      icon: ChevronRightIcon,
      label: "Next slide",
      class: cn("end-0", options.class)
    })
  )

/** A dot for each of `count` pages. */
export const CarouselDots = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly count: number }
) =>
  CarouselIndicatorGroup(h).class(
    cn("flex justify-center gap-2", options.class)
  ).children(
    Array.from(
      { length: options.count },
      (_, index) =>
        CarouselIndicator(h).key(String(index)).attr("page", String(index + 1))
          .children(
            h.button.attrs({
              type: "button",
              "aria-label": `Slide ${index + 1}`
            })
              .class(
                "bg-muted-foreground/40 hover:bg-muted-foreground data-selected:bg-foreground focus-visible:ring-ring/50 relative block size-2 cursor-pointer rounded-full transition-[width,background-color] outline-none before:absolute before:-inset-x-1 before:-inset-y-2 focus-visible:ring-3 data-selected:w-5 motion-reduce:transition-none"
              )
          )
    )
  )
