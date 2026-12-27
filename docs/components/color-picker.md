---
title: Color Picker
description: "Choose a color by dragging across an area and along sliders, typing any CSS color, or picking a preset."
---

# Color Picker

<!-- Generated from @ui-sdk/web@0.1.0-beta.26 custom-elements.json by scripts/generate.ts. Do not edit. -->

```ts
import "@ui-sdk/web/color-picker" // registers the elements
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem
} from "ui-effect-sdk/color-picker"
```

Choose a color by dragging across an area and along sliders, typing any CSS color, or picking a preset.

Use the following composition to build a `ui-color-picker`:

```text
ui-color-picker
├── ui-color-picker-area
│   ├── ui-color-picker-area-canvas
│   └── ui-color-picker-area-thumb
├── ui-color-picker-slider
│   └── ui-color-picker-slider-thumb
├── ui-color-picker-slider
│   └── ui-color-picker-slider-thumb
├── ui-color-picker-swatch
├── ui-color-picker-input
├── ui-color-picker-channel-input
├── ui-color-picker-eye-dropper
└── ui-color-picker-swatches
    ├── ui-color-picker-swatch-item
    └── ui-color-picker-swatch-item
```

Every part is optional, so use the ones your picker needs.

- **ui-color-picker** holds the value and is a group around the parts.
- **ui-color-picker-area** edits two channels, like saturation across and brightness up. A press moves the thumb there and starts a drag. Its background is `--color-area-background`, so give it a size and that background.
- **ui-color-picker-area-canvas** paints the area pixel by pixel, for channels no gradient can draw, like OKLCH's chroma and lightness.
- **ui-color-picker-area-thumb** shows where the color sits in the area. It's a slider that screen readers hear as both channels.
- **ui-color-picker-slider** edits one `channel`, like `hue` or `alpha`, drawn by `--color-slider-background`. A hue slider also sets `--color-slider-spectrum`, every hue at full saturation.
- **ui-color-picker-slider-thumb** shows where the channel sits along its slider.
- **ui-color-picker-swatch** shows the color, named for screen readers, like "vivid blue".
- **ui-color-picker-input** wraps an `<input>`, which reads any CSS color when you press Enter or leave it. Text that isn't a color goes back to the value.
- **ui-color-picker-channel-input** edits one `channel` as a number, in the units people read it in, like 0 to 255 for red.
- **ui-color-picker-eye-dropper** picks a color from anywhere on the screen, where the browser can.
- **ui-color-picker-swatches** and **ui-color-picker-swatch-item** are a list of preset colors.

Each part writes the color as `--color-picker-color`, so a thumb or a swatch fills itself with `background: var(--color-picker-color)`. The picker is form-associated, so it submits its value like a native input. The inputs, the canvas, the eye dropper and preset items use the `<input>`, `<canvas>` or `<button>` you put inside them, or make one.

## Bindings

| Binding                   | Element                           | Controlled by the Model              |
| ------------------------- | --------------------------------- | ------------------------------------ |
| `ColorPicker`             | `<ui-color-picker>`               | `ColorPicker.value`: `Schema.String` |
| `ColorPickerArea`         | `<ui-color-picker-area>`          | –                                    |
| `ColorPickerAreaThumb`    | `<ui-color-picker-area-thumb>`    | –                                    |
| `ColorPickerAreaCanvas`   | `<ui-color-picker-area-canvas>`   | –                                    |
| `ColorPickerSlider`       | `<ui-color-picker-slider>`        | –                                    |
| `ColorPickerSliderThumb`  | `<ui-color-picker-slider-thumb>`  | –                                    |
| `ColorPickerInput`        | `<ui-color-picker-input>`         | –                                    |
| `ColorPickerChannelInput` | `<ui-color-picker-channel-input>` | –                                    |
| `ColorPickerSwatch`       | `<ui-color-picker-swatch>`        | –                                    |
| `ColorPickerEyeDropper`   | `<ui-color-picker-eye-dropper>`   | –                                    |
| `ColorPickerSwatches`     | `<ui-color-picker-swatches>`      | –                                    |
| `ColorPickerSwatchItem`   | `<ui-color-picker-swatch-item>`   | –                                    |

## Styling hooks

Each line names the element that carries the attributes. A part that wraps a native control puts them on that control, not on itself: style `ui-select-trigger > button`, not `ui-select-trigger`. The `data-slot` selector matches the right element either way.

- `ui-color-picker`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-area`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-area-thumb`: `data-area-thumb` (Present on the area's thumb, which a press on the area moves and focuses), `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-slider`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-orientation` (The slider's axis), `data-channel` (The channel the part edits), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-slider-thumb`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-orientation` (The slider's axis), `data-channel` (The channel the part edits), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-input > input`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-channel-input`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-channel` (The channel the part edits), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-swatch`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-eye-dropper`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits), `data-unsupported` (Present when the browser can't pick a color from the screen).
- `ui-color-picker-swatches`: `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it), `data-required` (Present when the picker is required), `data-out-of-gamut` (Present while a drag or a key holds a color outside the gamut. The value is the closest color inside, and the parts move there once the change commits).
- `ui-color-picker-swatch-item`: `data-selected` (Present on the swatch item whose color is the value), `data-disabled` (Present when the picker is disabled, by its own prop or a `<fieldset>`), `data-readonly` (Present when the picker shows its color but can't change it).

## Attributes

Set them with `.attr`, like `Slider(h).attr("min", "0")`; a boolean attribute is on when present: `.attr("disabled", "")`. The keys under Bindings are left out: the Model sets them. Parts also take `for` (the id of the root they belong to, when they're outside it) and most take `as-child` (bind to the first child instead).

| Element                           | Attribute     | Type                                                                                                                                   | Default                                                             | What it does                                                                                                                                                                                                     |
| --------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<ui-color-picker>`               | `space`       | `"hsv" \| "hsl" \| "srgb" \| "oklch"`                                                                                                  | `"hsv"`                                                             | The space the parts edit in, which decides their channels: `"hsv"` has hue, saturation and brightness, `"hsl"` hue, saturation and lightness, `"srgb"` red, green and blue, `"oklch"` lightness, chroma and hue. |
|                                   | `format`      | `"hsl" \| "srgb" \| "oklch" \| "srgb-linear" \| "display-p3" \| "hwb" \| "lab" \| "lch" \| "oklab" \| "xyz-d65" \| "xyz-d50" \| "hex"` | `"hex" for `"hsv"`, which CSS can't write, and the space otherwise` | How the value is written: `"hex"`, or a space in its CSS syntax, like `"oklch"`.                                                                                                                                 |
|                                   | `gamut`       | `false \| "srgb" \| "p3"`                                                                                                              | `"srgb"`                                                            | The colors the value can hold.                                                                                                                                                                                   |
|                                   | `disabled`    | `boolean`                                                                                                                              |                                                                     | Disables every part: they can't be focused or changed, and the value isn't submitted.                                                                                                                            |
|                                   | `read-only`   | `boolean`                                                                                                                              |                                                                     | Keeps the parts focusable and the value submitted, but stops changes.                                                                                                                                            |
|                                   | `required`    | `boolean`                                                                                                                              |                                                                     | Marks it required, with `data-required`.                                                                                                                                                                         |
|                                   | `name`        | `string`                                                                                                                               |                                                                     | The name the value submits under.                                                                                                                                                                                |
|                                   | `form`        | `string`                                                                                                                               |                                                                     | The id of a form to belong to, when it isn't inside that form.                                                                                                                                                   |
|                                   | `debug`       | `boolean`                                                                                                                              |                                                                     | Logs every change to the console, with its reason and what caused it.                                                                                                                                            |
| `<ui-color-picker-area>`          | `x`           | `"alpha" \| "hue" \| "saturation" \| "brightness" \| "lightness" \| "chroma" \| "red" \| "green" \| "blue"`                            | `saturation, red or chroma, by space`                               | The channel across, left to right.                                                                                                                                                                               |
|                                   | `y`           | `"alpha" \| "hue" \| "saturation" \| "brightness" \| "lightness" \| "chroma" \| "red" \| "green" \| "blue"`                            | `brightness, lightness or green, by space`                          | The channel up, bottom to top.                                                                                                                                                                                   |
| `<ui-color-picker-slider>`        | `channel`     | `"alpha" \| "hue" \| "saturation" \| "brightness" \| "lightness" \| "chroma" \| "red" \| "green" \| "blue"`                            | `hue, or blue in sRGB`                                              | The channel the slider edits, like `"hue"` or `"alpha"`.                                                                                                                                                         |
|                                   | `orientation` | `"horizontal" \| "vertical"`                                                                                                           | `"horizontal"`                                                      | The slider's axis.                                                                                                                                                                                               |
| `<ui-color-picker-channel-input>` | `channel`     | `"alpha" \| "hue" \| "saturation" \| "brightness" \| "lightness" \| "chroma" \| "red" \| "green" \| "blue"`                            | `hue, or blue in sRGB`                                              | The channel the input edits, like `"hue"` or `"alpha"`.                                                                                                                                                          |
| `<ui-color-picker-swatch-item>`   | `value`       | `string`                                                                                                                               |                                                                     | The color it picks, as any CSS color.                                                                                                                                                                            |
