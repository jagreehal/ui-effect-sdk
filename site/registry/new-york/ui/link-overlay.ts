import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

/**
 * The classes that let a `LinkOverlay` cover an element, and lift the links
 * and buttons inside it above the overlay. Put them on the card:
 * `Card(h, { class: linkBoxClass })`. They make those links and buttons
 * `relative`, so to place one in a corner, position a wrapper around it.
 */
export const linkBoxClass =
  "relative [&_:is(a[href],button):not([data-slot=link-overlay])]:relative [&_:is(a[href],button):not([data-slot=link-overlay])]:z-1 has-[[data-slot=link-overlay]:focus-visible]:ring-ring/50 has-[[data-slot=link-overlay]:focus-visible]:ring-3"

/**
 * The card's one real link, on its title. A layer from it covers the card, so
 * a press anywhere follows it: `LinkOverlay(h).attr("href", "/lamp").children("Walnut lamp")`.
 * Nothing between it and the card may be positioned, or the layer stops there.
 */
export const LinkOverlay = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.a
    .class(
      cn(
        "underline-offset-4 outline-none before:absolute before:inset-0 before:content-[''] focus-visible:underline",
        options.class
      )
    )
    .attr("data-slot", "link-overlay")
