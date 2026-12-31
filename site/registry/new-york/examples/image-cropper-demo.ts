// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/image-cropper"
import { Button } from "@/registry/new-york/ui/button"
import {
  ImageCrop,
  ImageCropper,
  ImageCropperFlip,
  ImageCropperFrame,
  ImageCropperRoot,
  ImageCropperRotate,
  ImageCropperZoom
} from "@/registry/new-york/ui/image-cropper"
import { cropImage } from "@ui-sdk/core/image"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlFiles } from "effect/ui/html"

const LEAST = 160

// In your app, the URL of the file someone picked.
const photo = `data:image/svg+xml,${
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640"><rect width="960" height="640" fill="#bae6fd"/><circle cx="760" cy="130" r="60" fill="#fde047"/><path d="M0 420 200 260l180 140 160-190 220 230 200-90v290H0z" fill="#5b8a72"/><rect y="470" width="960" height="170" fill="#3f6b50"/><path d="M330 470V330l110-80 110 80v140z" fill="#fef3c7"/><path d="M305 345 440 240l135 105-18 20-117-88-117 88z" fill="#b45309"/><rect x="415" y="380" width="50" height="90" fill="#7c2d12"/><rect x="355" y="365" width="40" height="40" fill="#7dd3fc"/><rect x="485" y="365" width="40" height="40" fill="#7dd3fc"/><path d="M400 470h80l70 170H330z" fill="#e7d3a8"/></svg>`
  )
}`

const ImageCropperDemoMessage = UiSchema.TaggedEnum({
  MovedCrop: { crop: ImageCrop },
  ClickedSave: {},
  SavedPicture: { picture: Schema.String },
  FailedPicture: {}
})

const CutPicture = Command.make(
  "CutPicture",
  { args: { crop: ImageCrop }, mode: "switch" },
  ({ crop }) =>
    Effect.tryPromise(() =>
      // oxlint-disable-next-line anti-slop/no-shape-in-symbol-names -- the name ui-sdk gave it
      cropImage(photo, crop, { shape: "circle", width: 256 })
    ).pipe(
      Effect.flatMap(HtmlFiles.readAsDataUrl),
      Effect.match({
        onSuccess: (picture) =>
          ImageCropperDemoMessage.SavedPicture({ picture }),
        onFailure: () => ImageCropperDemoMessage.FailedPicture()
      })
    )
)

export const ImageCropperDemo = Html.component({
  name: "ImageCropperDemo",
  model: Schema.Struct({
    crop: ImageCrop,
    picture: Schema.NullOr(Schema.String),
    note: Schema.String
  }),
  message: ImageCropperDemoMessage
}).make({
  init: () => ({
    crop: {
      x: 270,
      y: 180,
      width: 340,
      height: 340,
      rotation: 0,
      flipX: false,
      flipY: false
    },
    picture: null,
    note: "Drag the circle or its handles, then save."
  }),
  update: {
    MovedCrop: ($, { crop }) => $.evolve({ crop: () => crop }),
    // Refused: a smaller piece would look blurred as a profile picture.
    ClickedSave: ($) =>
      Math.round($.model.crop.width) < LEAST
        ? $.evolve({
          note: () =>
            `That's ${
              Math.round($.model.crop.width)
            } pixels wide. A picture needs ${LEAST} to stay sharp.`
        })
        : $.run(CutPicture.make({ crop: $.model.crop })),
    SavedPicture: ($, { picture }) =>
      $.evolve({ picture: () => picture, note: () => "Saved your picture." }),
    FailedPicture: ($) =>
      $.evolve({ note: () => "The picture couldn't be cut. Try again." })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md flex-col gap-3").children(
      ImageCropperRoot(h)
        .attrs({ "aria-label": "Profile picture", src: photo })
        .attr("shape", "circle")
        .pipe(
          ImageCropper.crop(
            ImageCrop,
            model.crop,
            (crop) => ImageCropperDemoMessage.MovedCrop({ crop })
          )
        )
        .children(
          ImageCropperFrame(h, { alt: "A cottage below green hills" }),
          h.div.class("flex items-center gap-2").children(
            ImageCropperZoom(h),
            ImageCropperRotate(h),
            ImageCropperFlip(h)
          )
        ),
      h.div.class("flex items-center gap-3").children(
        model.picture === null
          ? h.div.key("empty").attr("aria-hidden", "true").class(
            "bg-muted size-14 shrink-0 rounded-full border"
          )
          : h.img.key("picture").attrs({
            src: model.picture,
            alt: "Your picture"
          }).class("size-14 shrink-0 rounded-full border"),
        h.output.class("text-muted-foreground min-w-0 flex-1 text-sm").children(
          model.note
        ),
        Button(h)
          .on("click", ImageCropperDemoMessage.ClickedSave())
          .children("Save")
      )
    )
})
