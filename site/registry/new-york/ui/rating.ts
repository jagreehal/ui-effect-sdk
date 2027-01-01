import { Icon } from "@/registry/new-york/lib/icon"
import { StarIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import { Rating as RatingElement, RatingItem } from "ui-effect-sdk/rating"

const stars = [1, 2, 3, 4, 5]

/**
 * Five stars that take a score, or show one with `read-only`. `.attr("step", "0.5")` allows halves:
 * `Rating(h).attr("aria-label", "Rate your stay").pipe(RatingElement.value(model.score, (score) => Message.RatedStay({ score })))`.
 * Touch screens get bigger stars, so half of one is easy to press. `size: "sm"` keeps a score that only shows small.
 * Register its elements once: `import "@ui-sdk/web/rating"`.
 */
export const Rating = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly size?: "sm" | "default" | undefined
  } = {}
) =>
  RatingElement(h)
    .class(
      cn(
        "flex w-fit gap-0.5 text-amber-600 data-disabled:opacity-50 dark:text-amber-400 [&_svg]:size-5 [&_ui-rating-radio]:rounded-sm [&_ui-rating-radio]:outline-none [&_ui-rating-radio]:focus-visible:ring-3 [&_ui-rating-radio]:focus-visible:ring-ring/50",
        options.size !== "sm" && "pointer-coarse:[&_svg]:size-12",
        options.class
      )
    )
    .forward((rating) =>
      rating.children(
        ...stars.map((star) =>
          RatingItem(h).key(String(star)).class("block").children(
            Icon(h, StarIcon),
            // The filled copy, cut off at the score: `--rating-fill` is 0 to 1.
            h.span
              .class(
                "pointer-events-none absolute inset-y-0 start-0 w-[calc(var(--rating-fill,0)*100%)] overflow-hidden [&_svg]:fill-current"
              )
              .children(Icon(h, StarIcon))
          )
        )
      )
    )

/** The binding: `RatingElement.value` ties the score to the Model. */
export { RatingElement }
