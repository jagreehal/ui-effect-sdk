import { cn } from "@/registry/new-york/lib/utils"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

const columnCount = 4

// Makes a column taller than the tilted grid, so its loop shows no gap.
const tilesPerSet = 6

/**
 * A backdrop of tiles laid back at an angle, its columns scrolling in
 * opposite directions. It fills a box with a height, and it's decoration:
 * hidden from screen readers, so put the message in real text over it, with
 * a button that sets `paused`. Pass at least four tiles, a view each.
 *
 * `Marquee3D(h, { class: "h-96", paused: model.paused, tiles: shots.map((src) => h.img.attrs({ src, alt: "" })) })`
 */
export const Marquee3D = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly tiles: ReadonlyArray<View.Content<Msg>>
    readonly class?: string | undefined
    readonly paused?: boolean | undefined
  }
) => {
  const columns = Array.from(
    { length: columnCount },
    (_, column) =>
      options.tiles.filter((_tile, index) => index % columnCount === column)
  )

  return h.div
    .class(
      cn(
        "group/marquee-3d pointer-events-none @container-[size] relative w-full overflow-hidden mask-[radial-gradient(closest-side,black_60%,transparent)]",
        options.class
      )
    )
    .attrs({
      "aria-hidden": "true",
      "data-slot": "marquee-3d",
      "data-paused": options.paused === true ? "" : undefined
    })
    .children(
      h.div
        .class(
          "absolute top-1/2 left-1/2 flex w-[150cqmax] transform-[translate(-50%,-50%)_rotateX(55deg)_rotateZ(-45deg)] items-start rtl:transform-[translate(-50%,-50%)_rotateX(55deg)_rotateZ(45deg)]"
        )
        .children(
          ...columns.map((tiles, column) => {
            const copies = tiles.length === 0
              ? 0
              : Math.ceil(tilesPerSet / tiles.length) * 2

            return h.div
              .key(`column-${column}`)
              .class(
                "min-w-0 flex-1 animate-[marquee-3d-column_var(--marquee-3d-duration,40s)_linear_infinite] group-data-paused/marquee-3d:[animation-play-state:paused] odd:[animation-direction:reverse] motion-reduce:animate-none"
              )
              .children(
                ...Array.from({ length: copies }).flatMap((_, copy) =>
                  tiles.map((tile, index) =>
                    h.div
                      .key(`tile-${copy}-${index}`)
                      .class(
                        "aspect-4/3 p-[1cqmax] *:size-full *:overflow-hidden *:rounded-xl *:object-cover"
                      )
                      .children(tile)
                  )
                )
              )
          })
        )
    )
}
