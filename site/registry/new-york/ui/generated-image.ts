import { Icon } from "@/registry/new-york/lib/icon"
import { ImageIcon } from "@/registry/new-york/lib/icons"
import { ImageOffIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

/** Where the image is: on its way, here, or not coming. */
export type GeneratedImageState =
  | { readonly state: "generating" }
  | { readonly state: "done"; readonly src: string; readonly alt: string }
  | { readonly state: "error"; readonly message: string }

const content = <Msg>(h: Html.H<Msg>, image: GeneratedImageState) => {
  switch (image.state) {
    case "generating":
      return h.div
        .key("generating")
        .class(
          "text-muted-foreground grid size-full place-items-center content-center gap-2 after:pointer-events-none after:absolute after:inset-0 after:animate-[generated-image-sweep_1.8s_ease-in-out_infinite] after:bg-linear-to-r after:from-transparent after:via-foreground/10 after:to-transparent motion-reduce:after:animate-none motion-reduce:after:hidden"
        )
        .children(
          Icon(h, ImageIcon, { class: "size-6" }),
          "Generating image"
        )

    case "done":
      return h.img
        .key("done")
        .class(
          "size-full object-cover transition-[opacity,filter] duration-500 motion-reduce:transition-none starting:opacity-0 starting:blur-md"
        )
        .attrs({ src: image.src, alt: image.alt })

    case "error":
      return h.div
        .key("error")
        .class(
          "text-destructive grid size-full place-items-center content-center gap-2 p-4 text-center"
        )
        .children(Icon(h, ImageOffIcon, { class: "size-6" }), image.message)
  }
}

/**
 * A frame with the image's shape from the start, so nothing moves when it
 * arrives. `ratio` is written as `16/9`:
 *
 * `GeneratedImage(h, { ratio: "1/1", image: { state: "generating" } })`
 */
export const GeneratedImage = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly image: GeneratedImageState
    readonly ratio?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const { image, ratio = "1/1" } = options

  return h.div
    .class(
      cn(
        "bg-muted relative w-full overflow-hidden rounded-xl text-sm data-[state=error]:bg-destructive/10",
        options.class
      )
    )
    .style({ aspectRatio: ratio })
    .attrs({
      "data-state": image.state,
      "aria-live": "polite",
      "aria-busy": image.state === "generating" ? "true" : "false"
    })
    .children(content(h, image))
}
