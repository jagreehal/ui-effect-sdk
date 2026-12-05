// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/image-cropper"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { decoded } from "../Controlled.ts"

const ImageCropperElement = Html.customElement({
  tag: "ui-image-cropper",
  properties: {
    crop: Schema.Unknown
  },
  events: {
    /** Runs while the crop changes: on every step of a drag, a key or the wheel, and once an image loads. `event.preventDefault()` stops it. */
    "cropchange": change(Schema.Unknown),
    /** Runs once an interaction that changed the crop ends: the pointer lifts, a key is pressed, the wheel pauses. For saving. */
    "cropcommit": change(Schema.Unknown)
  }
})

/**
 * Choose the part of an image to keep by moving and resizing a selection, or by panning and zooming the image under it.
 *
 * @stability experimental
 */
export const ImageCropper = Object.assign(ImageCropperElement, {
  /**
   * Binds `crop` to the Model; `schema` decodes what <ImageCropper> sends.
   *
   * @stability experimental
   */
  crop: decoded("crop", "cropchange")
})

/**
 * Part of `<ui-image-cropper>`.
 *
 * @stability experimental
 */
export const ImageCropperViewport = Html.customElement({
  tag: "ui-image-cropper-viewport"
})

/**
 * Part of `<ui-image-cropper>`.
 *
 * @stability experimental
 */
export const ImageCropperImage = Html.customElement({
  tag: "ui-image-cropper-image"
})

/**
 * Part of `<ui-image-cropper>`.
 *
 * @stability experimental
 */
export const ImageCropperSelection = Html.customElement({
  tag: "ui-image-cropper-selection"
})

/**
 * Part of `<ui-image-cropper>`.
 *
 * @stability experimental
 */
export const ImageCropperGrid = Html.customElement({
  tag: "ui-image-cropper-grid"
})

/**
 * Part of `<ui-image-cropper>`.
 *
 * @stability experimental
 */
export const ImageCropperHandle = Html.customElement({
  tag: "ui-image-cropper-handle"
})

/**
 * Part of `<ui-image-cropper>`.
 *
 * @stability experimental
 */
export const ImageCropperZoom = Html.customElement({
  tag: "ui-image-cropper-zoom"
})

/**
 * Part of `<ui-image-cropper>`.
 *
 * @stability experimental
 */
export const ImageCropperRotate = Html.customElement({
  tag: "ui-image-cropper-rotate"
})

/**
 * Part of `<ui-image-cropper>`.
 *
 * @stability experimental
 */
export const ImageCropperFlip = Html.customElement({
  tag: "ui-image-cropper-flip"
})
