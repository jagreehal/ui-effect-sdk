import { cn } from "@/registry/new-york/lib/utils"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

const shown =
  "opacity-0 transition-opacity duration-500 group-hover/pin-3d:opacity-100 group-has-focus-visible/pin-3d:opacity-100"

const ring =
  "bg-primary/10 border-primary/20 absolute inset-0 animate-[pin-3d-ring_6s_ease-out_infinite_backwards] rounded-full border [animation-play-state:paused] group-hover/pin-3d:[animation-play-state:running] group-has-focus-visible/pin-3d:[animation-play-state:running] motion-reduce:animate-none"

/**
 * A card that leans back under the pointer or on focus, while a line of light
 * rises from it to `title`. With `href`, one link named by `title` covers the
 * card, so keep other controls out of it. Under reduced motion only the pin
 * fades in: `Pin3D(h, { title: "View project", href: "/project" }, h.p("Design system"))`.
 */
export const Pin3D = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly title: string
    readonly href?: string | undefined
    readonly class?: string | undefined
  },
  ...content: ReadonlyArray<View.Content<Msg>>
) =>
  h.div
    .class(
      cn("group/pin-3d relative w-72 max-w-full pt-12", options.class)
    )
    .attr("data-slot", "pin-3d")
    .children(
      options.href === undefined
        && h.span.class("sr-only").children(options.title),
      h.div.class("relative perspective-[1000px]").children(
        h.div
          .class(
            "bg-card text-card-foreground group-has-focus-visible/pin-3d:border-ring overflow-hidden rounded-2xl border p-4 shadow-lg transition-[transform,border-color] duration-700 motion-reduce:transition-none motion-safe:group-hover/pin-3d:transform-[rotateX(40deg)_scale(0.8)] motion-safe:group-has-focus-visible/pin-3d:transform-[rotateX(40deg)_scale(0.8)]"
          )
          .attr("data-slot", "pin-3d-card")
          .children(...content),
        options.href !== undefined
          && h.a
            .class("absolute inset-0 rounded-2xl outline-none")
            .attrs({ href: options.href, "aria-label": options.title })
      ),
      h.div
        .class(cn(shown, "pointer-events-none absolute inset-0"))
        .attr("aria-hidden", "true")
        .children(
          h.span
            .class(
              "bg-primary text-primary-foreground absolute top-0 left-1/2 z-10 max-w-full -translate-x-1/2 truncate rounded-full px-3 py-1 text-xs font-medium"
            )
            .children(options.title),
          h.span.class(
            "to-primary absolute top-6 bottom-[42%] left-1/2 w-px origin-bottom -translate-x-1/2 bg-linear-to-t from-transparent from-0% via-primary via-20% transition-[scale] duration-700 group-hover/pin-3d:scale-y-100 group-has-focus-visible/pin-3d:scale-y-100 motion-safe:scale-y-0"
          ),
          h.span.class(
            "bg-primary absolute bottom-[42%] left-1/2 size-1.5 -translate-x-1/2 translate-y-1/2 rounded-full"
          ),
          // A plane laid back under the line, so its circles look like ellipses.
          h.span
            .class(
              "absolute bottom-[42%] left-1/2 block size-40 transform-[translate(-50%,50%)_rotateX(70deg)]"
            )
            .children(
              h.span.class(ring, "motion-reduce:scale-100"),
              h.span.class(ring, "[animation-delay:2s] motion-reduce:scale-66"),
              h.span.class(ring, "[animation-delay:4s] motion-reduce:scale-33")
            )
        )
    )
