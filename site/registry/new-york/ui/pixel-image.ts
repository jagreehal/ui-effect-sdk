import { Icon } from "@/registry/new-york/lib/icon"
import { RotateCcwIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Schema } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const PixelImageMessage = UiSchema.TaggedEnum({
  LoadedImage: { src: Schema.String },
  ClickedReplay: {}
})

// `decode` settles for an image that loaded before hydration too, and for one
// that can't load.
const AwaitImage = Mount.make(
  "PixelImage.awaitImage",
  { args: { src: Schema.String } },
  (node: HTMLImageElement, { src }) =>
    Effect.promise(() => node.decode().catch(() => undefined)).pipe(
      Effect.as(PixelImageMessage.LoadedImage({ src }))
    )
)

/** Scattered, and the same on the server and in the browser. */
const delay = (index: number) => ((index * index * 31 + index * 17) % 97) / 97

// A pixel over its neighbours, so no hairline shows between the pieces.
const edge = (part: number, of: number) =>
  `calc(${(part / of * 100).toFixed(3)}% - 1px)`

/**
 * A picture that arrives in pieces, gray first, then in color, once it has
 * loaded. Its shape and width are classes: square and up to 24rem by default.
 * Under reduced motion it shows at once.
 *
 * `PixelImage(h, { props: { src: "/harbour.jpg", alt: "A harbour at dusk", columns: 8, rows: 8 } })`
 */
export const PixelImage = Html.component({
  name: "PixelImage",
  props: Schema.Struct({
    src: Schema.String,
    alt: Schema.String,
    /** 6 by default. */
    columns: Schema.optionalKey(Schema.Int),
    /** 4 by default. */
    rows: Schema.optionalKey(Schema.Int),
    class: Schema.optionalKey(Schema.String)
  }),
  // `loaded` is the last source that arrived, so an old one never shows a new
  // one early. `run` counts the reveals: a new one draws new pieces, which
  // start over, as a new source does.
  model: Schema.Struct({
    loaded: Schema.NullOr(Schema.String),
    run: Schema.Number
  }),
  message: PixelImageMessage
}).make({
  init: () => ({ loaded: null, run: 0 }),
  update: {
    LoadedImage: ($, { src }) => $.evolve({ loaded: () => src }),
    ClickedReplay: ($) => $.evolve({ run: (run) => run + 1 })
  },
  view: (h, model) => {
    const { alt, columns = 6, rows = 4, src } = h.props
    const revealed = model.loaded === src

    return h.div
      .class(
        cn(
          "relative aspect-square w-full max-w-96 overflow-hidden rounded-xl",
          h.props.class
        )
      )
      .attr("data-slot", "pixel-image")
      .children(
        // Sizes nothing and shows nothing: it only says when the file is here.
        h.img.key(`loader-${src}`).class("absolute size-px opacity-0").attrs({
          src,
          alt: ""
        }).onMount(AwaitImage({ src })),
        h.div
          .key(`run-${model.run}-${src}`)
          .class(
            cn(
              "absolute inset-0",
              !revealed
                ? "opacity-0 motion-reduce:opacity-100"
                : "animate-[pixel-image-gray_1s_ease-out_1.3s_backwards] motion-reduce:animate-none"
            )
          )
          .attrs({ role: "img", "aria-label": alt })
          .children(
            ...Array.from({ length: columns * rows }, (_, index) => {
              const column = index % columns
              const row = Math.floor(index / columns)

              return h.img
                .key(`piece-${index}`)
                .class(
                  cn(
                    "absolute inset-0 size-full object-cover",
                    revealed
                      && "animate-[pixel-image-piece_1s_ease-out_backwards] motion-reduce:animate-none"
                  )
                )
                .attrs({ src, alt: "" })
                .style({
                  clipPath: `inset(${edge(row, rows)} ${
                    edge(columns - column - 1, columns)
                  } ${edge(rows - row - 1, rows)} ${edge(column, columns)})`,
                  animationDelay: `${Math.round(delay(index) * 1200)}ms`
                })
            })
          ),
        Button(h, {
          variant: "secondary",
          size: "sm",
          class: "absolute end-3 top-3 motion-reduce:hidden"
        })
          .key("replay")
          .on("click", PixelImageMessage.ClickedReplay())
          .children(Icon(h, RotateCcwIcon), "Replay")
      )
  }
})
