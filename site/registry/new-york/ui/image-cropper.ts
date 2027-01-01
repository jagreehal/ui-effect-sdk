import { Icon } from "@/registry/new-york/lib/icon"
import { RotateCwIcon } from "@/registry/new-york/lib/icons"
import { FlipHorizontalIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import type { Html } from "effect/ui/html"
import {
  ImageCropper,
  ImageCropperFlip as ImageCropperFlipElement,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate as ImageCropperRotateElement,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom as ImageCropperZoomElement
} from "ui-effect-sdk/image-cropper"

/** `ImageCropper.crop` binds it to the Model. Register its elements once: `import "@ui-sdk/web/image-cropper"`. */
export { ImageCropper }

/** The part to keep, in the picture's own pixels once it's turned and flipped. */
export const ImageCrop = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
  rotation: Schema.Literals([0, 90, 180, 270]),
  flipX: Schema.Boolean,
  flipY: Schema.Boolean
})

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The cropper. `aspect-ratio`, `shape`, `min-width` and `mode` are attributes:
 * `ImageCropperRoot(h).attrs({ src, "aria-label": "Photo" }).pipe(ImageCropper.crop(ImageCrop, model.crop, (crop) => Message.MovedCrop({ crop }))).children(ImageCropperFrame(h, { alt: "..." }))`.
 */
export const ImageCropperRoot = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => ImageCropper(h).class(cn("flex w-full flex-col gap-3", options.class))

const grid =
  "rounded-[inherit] bg-[linear-gradient(to_right,transparent_33.1%,white_33.1%,white_33.5%,transparent_33.5%,transparent_66.5%,white_66.5%,white_66.9%,transparent_66.9%),linear-gradient(to_bottom,transparent_33.1%,white_33.1%,white_33.5%,transparent_33.5%,transparent_66.5%,white_66.5%,white_66.9%,transparent_66.9%)] opacity-0 data-dragging:opacity-50"

/** The picture, the box over it and the box's eight handles. */
export const ImageCropperFrame = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly alt: string }
) =>
  ImageCropperViewport(h).class(
    cn(
      "bg-muted aspect-(--image-cropper-aspect-ratio,3/2) max-h-96 rounded-xl",
      options.class
    )
  ).children(
    ImageCropperImage(h)(
      h.img.class("block size-full object-contain").attr("alt", options.alt)
    ),
    ImageCropperSelection(h).class(
      "shadow-[0_0_0_100vmax_rgb(0_0_0/0.55)] outline-2 outline-white focus-visible:outline-4 data-[shape=circle]:rounded-full"
    ).children(ImageCropperGrid(h).class(grid)),
    ["n", "e", "s", "w", "nw", "ne", "se", "sw"].map((position) =>
      ImageCropperHandle(h)
        .key(position)
        .attr("position", position)
        .class(
          "focus-visible:ring-ring size-2.5 -translate-1/2 rounded-[2px] bg-white outline outline-black/40 after:absolute after:-inset-3 focus-visible:ring-4"
        )
    )
  )

/** A range that zooms, by shrinking the box about its middle. */
export const ImageCropperZoom = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ImageCropperZoomElement(h).class(cn("flex min-w-0 flex-1", options.class))
    .children(
      h.input.attrs({ type: "range", "aria-label": "Zoom" }).class(
        "accent-primary focus-visible:ring-ring/50 h-4 w-full min-w-0 cursor-pointer rounded-full outline-none focus-visible:ring-3"
      )
    )

/** Turns the picture a quarter clockwise. */
export const ImageCropperRotate = <Msg>(h: Html.H<Msg>) =>
  ImageCropperRotateElement(h)(
    Button(h, { variant: "outline", size: "icon" })
      .attr("aria-label", "Turn clockwise")
      .children(Icon(h, RotateCwIcon))
  )

/** Mirrors the picture, left to right. */
export const ImageCropperFlip = <Msg>(h: Html.H<Msg>) =>
  ImageCropperFlipElement(h)(
    Button(h, { variant: "outline", size: "icon" })
      .attr("aria-label", "Mirror")
      .children(Icon(h, FlipHorizontalIcon))
  )
