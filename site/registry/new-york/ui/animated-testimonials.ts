import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronLeftIcon,
  ChevronRightIcon
} from "@/registry/new-york/lib/icons"
import { PauseIcon, PlayIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport
} from "ui-effect-sdk/carousel"

/** Its bindings: `TestimonialsCarousel.page` and `TestimonialsCarousel.playing`. Register its elements once: `import "@ui-sdk/web/carousel"`. */
export { Carousel as TestimonialsCarousel }

export interface Testimonial<Msg> {
  readonly name: string
  readonly role: string
  readonly quote: string
  /** An `<img>` or an `<svg>` that fills its frame. It's hidden from screen readers. */
  readonly portrait: View.Content<Msg>
}

const tilts = ["-rotate-8", "rotate-6", "-rotate-3", "rotate-9"]

/**
 * One quote at a time beside a tilted stack of portraits. The Model holds the
 * page, from 1, and whether it plays; the pointer and a hidden tab hold it,
 * and it stops for good once someone picks a quote:
 *
 * `AnimatedTestimonials(h, { label: "Testimonials", testimonials, page: model.page, playing: model.playing })
 *   .pipe(TestimonialsCarousel.page(model.page, (page) => Message.ShowedQuote({ page })), TestimonialsCarousel.playing(model.playing, (playing) => Message.ToggledPlaying({ playing })))`
 */
export const AnimatedTestimonials = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string
    readonly testimonials: ReadonlyArray<Testimonial<Msg>>
    readonly page: number
    readonly playing: boolean
    readonly class?: string | undefined
  }
) => {
  const { page, playing, testimonials } = options

  return Carousel(h)
    .class(cn("@container/testimonials block w-full max-w-3xl", options.class))
    .attrs({ "aria-label": options.label, loop: "" })
    .children(
      h.div
        .class(
          "grid items-center gap-8 @xl/testimonials:grid-cols-2 @xl/testimonials:gap-12"
        )
        .children(
          h.div
            .class(
              "relative mx-auto aspect-square w-full max-w-64 @xl/testimonials:max-w-80"
            )
            .attr("aria-hidden", "true")
            .children(
              ...testimonials.map((testimonial, index) => {
                const active = index + 1 === page

                return h.div
                  .key(testimonial.name)
                  .class(
                    cn(
                      "bg-muted absolute inset-3 overflow-hidden rounded-2xl border shadow-md transition-[opacity,rotate] duration-500 motion-reduce:transition-none *:size-full *:object-cover",
                      active
                        ? "z-10"
                        : cn("opacity-60", tilts[index % tilts.length])
                    )
                  )
                  .children(testimonial.portrait)
              })
            ),
          h.div.class("flex min-w-0 flex-col gap-6").children(
            CarouselViewport(h)
              .class(
                "focus-visible:ring-ring/50 block snap-x snap-mandatory overflow-x-auto rounded-md outline-none [scrollbar-width:none] focus-visible:ring-3"
              )
              .children(
                CarouselContent(h).class("flex").children(
                  ...testimonials.map((testimonial, index) =>
                    CarouselItem(h)
                      .key(testimonial.name)
                      .class(
                        "block min-w-0 shrink-0 grow-0 basis-full snap-start"
                      )
                      .children(
                        h.p.class("text-lg font-semibold").children(
                          testimonial.name
                        ),
                        h.p.class("text-muted-foreground text-sm").children(
                          testimonial.role
                        ),
                        h.p.class("text-muted-foreground mt-5 leading-relaxed")
                          .children(
                            ...testimonial.quote.split(" ").flatMap((
                              word,
                              place
                            ) => [
                              h.span
                                .key(`word-${place}`)
                                .class(
                                  index + 1 === page
                                    && "animate-[animated-testimonials-word_0.3s_ease-out_backwards] motion-reduce:animate-none"
                                )
                                .style({ animationDelay: `${place * 25}ms` })
                                .children(word),
                              " "
                            ])
                          )
                      )
                  )
                )
              ),
            h.div.class("flex items-center gap-2").children(
              CarouselPrevious(h)(
                Button(h, {
                  variant: "secondary",
                  size: "icon-sm",
                  class: "rounded-full rtl:[&_svg]:rotate-180"
                })
                  .attr("aria-label", "Previous testimonial")
                  .children(Icon(h, ChevronLeftIcon))
              ),
              CarouselNext(h)(
                Button(h, {
                  variant: "secondary",
                  size: "icon-sm",
                  class: "rounded-full rtl:[&_svg]:rotate-180"
                })
                  .attr("aria-label", "Next testimonial")
                  .children(Icon(h, ChevronRightIcon))
              ),
              CarouselPlayToggle(h)(
                Button(h, {
                  variant: "ghost",
                  size: "icon-sm",
                  class: "rounded-full"
                })
                  .attr(
                    "aria-label",
                    playing ? "Pause testimonials" : "Play testimonials"
                  )
                  .children(Icon(h, playing ? PauseIcon : PlayIcon))
              )
            )
          )
        )
    )
}
