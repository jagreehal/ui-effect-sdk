import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  ImageCropper,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport
} from "ui-effect-sdk/image-cropper"

export const entries = ["image-cropper"]

const photo = `data:image/svg+xml,${
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#e5e5e5"/><circle cx="460" cy="150" r="56" fill="#fafafa"/><path d="M0 280 120 170l110 100 120-130 130 125 90-60 70 40v175H0z" fill="#a3a3a3"/><path d="M0 330l160-80 120 70 150-80 210 85v95H0z" fill="#525252"/><path d="M0 380q160-35 320-10t320-5v55H0z" fill="#262626"/></svg>`
  )
}`

const handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"]

const Crop = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
  rotation: Schema.Number,
  flipX: Schema.Boolean,
  flipY: Schema.Boolean
})

const Message = UiSchema.TaggedEnum({
  MovedCrop: { crop: Crop, source: Schema.String }
})

export const Demo = Html.component({
  name: "ImageCropperDemo",
  model: Schema.Struct({ crop: Crop, source: Schema.String }),
  message: Message
}).make({
  init: () => ({
    crop: {
      x: 160,
      y: 60,
      width: 320,
      height: 240,
      rotation: 0,
      flipX: false,
      flipY: false
    },
    source: "none yet"
  }),
  update: {
    MovedCrop: ($, { crop, source }) =>
      $.evolve({ crop: () => crop, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      ImageCropper(h)
        .attrs({
          "aria-label": "Photo",
          src: photo,
          "min-width": "64",
          "min-height": "64"
        })
        .pipe(
          ImageCropper.crop(
            Crop,
            model.crop,
            (crop, { source }) => Message.MovedCrop({ crop, source })
          )
        )
        .children(
          ImageCropperViewport(h)(
            ImageCropperImage(h)(h.img.attr("alt", "Mountains at sunset")),
            ImageCropperSelection(h)(ImageCropperGrid(h)),
            ...handles.map((position) =>
              ImageCropperHandle(h).attr("position", position)
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${Math.round(model.crop.width)} x ${
          Math.round(model.crop.height)
        } at ${Math.round(model.crop.x)}, ${
          Math.round(model.crop.y)
        }, last change from ${model.source}`
      )
    )
})
