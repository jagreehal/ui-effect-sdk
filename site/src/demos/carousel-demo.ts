import { Icon } from "#site/lib/icon"
import { ChevronLeftIcon, ChevronRightIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport
} from "ui-effect-sdk/carousel"

export const entries = ["carousel"]

const plans = ["Hobby", "Pro", "Team", "Business", "Enterprise"]

const Message = UiSchema.TaggedEnum({
  ShowedPage: { page: Schema.Number, source: Schema.String }
})

export const Demo = Html.component({
  name: "CarouselDemo",
  model: Schema.Struct({ page: Schema.Number, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ page: 1, source: "none yet" }),
  update: {
    ShowedPage: ($, { page, source }) =>
      $.evolve({ page: () => page, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Carousel(h)
        .attr("aria-label", "Plans")
        .pipe(
          Carousel.page(
            model.page,
            (page, { source }) => Message.ShowedPage({ page, source })
          )
        )
        .children(
          h.div.attr("data-slot", "row").children(
            CarouselPrevious(h)(
              h.button
                .attr("type", "button")
                .attr("aria-label", "Previous slide")
                .children(Icon(h, ChevronLeftIcon))
            ),
            CarouselViewport(h)(
              CarouselContent(h)(
                ...plans.map((plan) =>
                  CarouselItem(h)(
                    h.div.attr("data-slot", "tile").children(plan)
                  )
                )
              )
            ),
            CarouselNext(h)(
              h.button
                .attr("type", "button")
                .attr("aria-label", "Next slide")
                .children(Icon(h, ChevronRightIcon))
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: page ${model.page} of ${plans.length}, last change from ${model.source}`
      )
    )
})
