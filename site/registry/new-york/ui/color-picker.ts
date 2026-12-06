import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  ColorPicker,
  ColorPickerArea as ColorPickerAreaElement,
  ColorPickerAreaThumb as ColorPickerAreaThumbElement,
  ColorPickerInput as ColorPickerInputElement,
  ColorPickerSlider as ColorPickerSliderElement,
  ColorPickerSliderThumb as ColorPickerSliderThumbElement,
  ColorPickerSwatch as ColorPickerSwatchElement,
  ColorPickerSwatches as ColorPickerSwatchesElement,
  ColorPickerSwatchItem as ColorPickerSwatchItemElement
} from "ui-effect-sdk/color-picker"

/**
 * The picker's binding: `ColorPicker.value` binds its color to the Model.
 * Register its elements once, at the app's entry point:
 * `import "@ui-sdk/web/color-picker"`.
 */
export { ColorPicker }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The picker, holding its parts:
 * `ColorPickerRoot(h).attr("aria-label", "Brand color").pipe(ColorPicker.value(...))`.
 * It sets `--checker`, the pattern behind transparent colors.
 */
export const ColorPickerRoot = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ColorPicker(h).class(
    cn(
      "flex w-64 max-w-full flex-col gap-3 [--checker:repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)_0_0/8px_8px] data-disabled:opacity-50",
      options.class
    )
  )

/** The two-channel area, painted by ui-sdk's `--color-area-background`. Put a `ColorPickerAreaThumb` inside. */
export const ColorPickerArea = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ColorPickerAreaElement(h).class(
    cn(
      "relative block h-40 cursor-crosshair rounded-md border [background:var(--color-area-background,var(--checker))] data-disabled:cursor-default data-readonly:cursor-default",
      options.class
    )
  )

const thumb =
  "focus-visible:ring-ring/50 block size-4 rounded-full border-2 border-white bg-(--color-picker-color) shadow-sm ring-1 ring-black/30 outline-none focus-visible:ring-[3px] data-out-of-gamut:border-dashed"

/** Where the color sits in the area. */
export const ColorPickerAreaThumb = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ColorPickerAreaThumbElement(h).class(
    cn(thumb, "-translate-1/2 rtl:translate-x-1/2", options.class)
  )

/**
 * One channel along a track, painted by ui-sdk's `--color-slider-background`:
 * `ColorPickerSlider(h).attr("channel", "hue").children(ColorPickerSliderThumb(h))`.
 */
export const ColorPickerSlider = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ColorPickerSliderElement(h).class(
    cn(
      "relative block h-3 rounded-full ring-1 ring-black/10 ring-inset [background:var(--color-slider-background)] data-[channel=alpha]:[background:var(--color-slider-background),var(--checker)]",
      options.class
    )
  )

/** Where the channel sits along its slider. */
export const ColorPickerSliderThumb = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ColorPickerSliderThumbElement(h).class(
    cn(
      thumb,
      "top-1/2 -translate-y-1/2 translate-x-[calc(var(--color-slider-thumb-position)*-1)] rtl:translate-x-(--color-slider-thumb-position)",
      options.class
    )
  )

const swatch =
  "rounded-md shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] [background:linear-gradient(var(--color-picker-color),var(--color-picker-color)),var(--checker)]"

/** The color, named for screen readers, like "vivid blue". */
export const ColorPickerSwatch = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ColorPickerSwatchElement(h).class(
    cn(swatch, "block size-9 shrink-0", options.class)
  )

/** The color as text, in a native input that reads any CSS color on Enter or blur. */
export const ColorPickerInput = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly label?: string | undefined } = {}
) =>
  ColorPickerInputElement(h).class(cn("block w-full", options.class)).children(
    h.input
      .class(
        "border-input dark:bg-input/30 focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 font-mono text-sm shadow-xs outline-none focus-visible:ring-[3px]"
      )
      .attr("aria-label", options.label ?? "Color")
  )

/** A grid of preset colors: `ColorPickerSwatches(h).attr("aria-label", "Presets")`. */
export const ColorPickerSwatches = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ColorPickerSwatchesElement(h).class(
    cn("grid grid-cols-8 gap-2", options.class)
  )

/**
 * One preset: `ColorPickerSwatchItem(h).attr("value", "#0ea5e9")`. ui-sdk
 * puts a button inside it, which carries the color and the selection.
 */
export const ColorPickerSwatchItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ColorPickerSwatchItemElement(h).class(
    cn(
      "[&>button]:ring-offset-background [&>button]:focus-visible:ring-ring/50 [&>button]:aria-selected:ring-foreground block aspect-square [&>button]:size-full [&>button]:rounded-md [&>button]:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] [&>button]:outline-none [&>button]:[background:linear-gradient(var(--color-picker-color),var(--color-picker-color)),var(--checker)] [&>button]:focus-visible:ring-[3px] [&>button]:aria-selected:ring-2 [&>button]:aria-selected:ring-offset-2",
      options.class
    )
  )
