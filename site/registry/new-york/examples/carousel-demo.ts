// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/carousel"
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselRoot
} from "@/registry/new-york/ui/carousel"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const cabins = [
  {
    name: "Pine Hollow",
    detail: "Sleeps 2, by the stream",
    picture: "bg-linear-to-br from-emerald-300 to-teal-700"
  },
  {
    name: "Saltmarsh",
    detail: "Sleeps 4, on the shore",
    picture: "bg-linear-to-br from-sky-300 to-indigo-700"
  },
  {
    name: "High Barn",
    detail: "Sleeps 6, with a wood stove",
    picture: "bg-linear-to-br from-amber-200 to-orange-700"
  },
  {
    name: "Heather Top",
    detail: "Sleeps 3, up on the moor",
    picture: "bg-linear-to-br from-fuchsia-300 to-purple-800"
  },
  {
    name: "Lantern House",
    detail: "Sleeps 8, open all winter",
    picture: "bg-linear-to-br from-rose-300 to-red-800"
  }
] as const

const CarouselDemoMessage = UiSchema.TaggedEnum({
  ShowedPage: { page: Schema.Number }
})

export const CarouselDemo = Html.component({
  name: "CarouselDemo",
  model: Schema.Struct({ page: Schema.Number }),
  message: CarouselDemoMessage
}).make({
  init: () => ({ page: 1 }),
  update: {
    ShowedPage: ($, { page }) => $.evolve({ page: () => page })
  },
  view: (h, model) =>
    CarouselRoot(h).attr("aria-label", "Cabins").pipe(
      Carousel.page(
        model.page,
        (page) => CarouselDemoMessage.ShowedPage({ page })
      )
    ).children(
      CarouselContent(h).children(
        cabins.map(({ detail, name, picture }) =>
          CarouselItem(h).key(name).children(
            h.div.class("bg-card overflow-hidden rounded-xl border").children(
              h.div.class(`aspect-[4/3] ${picture}`),
              h.div.class("p-4").children(
                h.p.class("font-medium").children(name),
                h.p.class("text-muted-foreground text-sm").children(detail)
              )
            )
          )
        )
      ),
      CarouselPrevious(h),
      CarouselNext(h),
      CarouselDots(h, { count: cabins.length }),
      h.output.class("text-muted-foreground text-center text-sm").children(
        `Cabin ${model.page} of ${cabins.length}`
      )
    )
})
