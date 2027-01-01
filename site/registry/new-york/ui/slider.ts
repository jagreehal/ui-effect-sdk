import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb as SliderThumbElement,
  SliderTrack,
  SliderValue as SliderValueElement
} from "ui-effect-sdk/slider"

/** `Slider.value.as` binds it to the Model. Register its elements once: `import "@ui-sdk/web/slider"`. */
export { Slider }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The slider, holding a `SliderBar`:
 * `SliderRoot(h).pipe(Slider.value.as(Schema.Number, model.volume, ...))`.
 * Add `.attr("orientation", "vertical")` and a height, such as `h-40`, to stand it up.
 */
export const SliderRoot = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Slider(h)
    .class(
      cn(
        "flex w-full min-w-0 flex-col gap-3 data-disabled:opacity-50 [&[orientation=vertical]]:w-auto [&[orientation=vertical]]:items-center",
        options.class
      )
    )
    .attr("thumb-alignment", "edge")

/** The track, its filled range and one thumb per label, in the order of the values: `SliderBar(h, { labels: ["Lowest price", "Highest price"] })`. */
export const SliderBar = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly labels: ReadonlyArray<string> }
) =>
  SliderControl(h)
    .class(
      cn(
        "flex h-5 w-full touch-none items-center select-none in-[ui-slider[orientation=vertical]]:h-full in-[ui-slider[orientation=vertical]]:min-h-0 in-[ui-slider[orientation=vertical]]:w-5 in-[ui-slider[orientation=vertical]]:flex-1 in-[ui-slider[orientation=vertical]]:justify-center",
        options.class
      )
    )
    .children(
      SliderTrack(h)
        .class(
          "bg-muted block h-1 w-full rounded-full in-[ui-slider[orientation=vertical]]:h-full in-[ui-slider[orientation=vertical]]:w-1"
        )
        .children(
          SliderIndicator(h).class("bg-primary block rounded-full"),
          options.labels.map((label) =>
            SliderThumbElement(h)
              .key(label)
              .class(
                "border-ring hover:ring-ring/50 has-focus-visible:ring-ring/50 data-dragging:ring-ring/50 absolute block size-4 rounded-full border bg-white shadow-sm transition-shadow after:absolute after:-inset-2 hover:ring-3 has-focus-visible:ring-3 data-dragging:ring-3 motion-reduce:transition-none"
              )
              .attr("aria-label", label)
          )
        )
    )

/** The value as text, a range joined with a dash. */
export const SliderValue = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  SliderValueElement(h).class(
    cn("text-muted-foreground block text-sm tabular-nums", options.class)
  )
