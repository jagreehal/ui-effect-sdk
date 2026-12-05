import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

/** The site's mark, three bars in a rounded square, and its name. */
export const Wordmark = <Msg>(h: Html.H<Msg>): View.Content<Msg> =>
  h.span.class("flex items-center gap-2").children(
    h.svg
      .class("size-6")
      .attrs({ viewBox: "0 0 32 32", "aria-hidden": "true" })
      .children(
        h.el("rect").attrs({
          width: "32",
          height: "32",
          rx: "8",
          fill: "currentColor"
        }),
        h.el("path").attrs({
          d: "M9 10.5h8M9 16h14M9 21.5h10",
          stroke: "var(--background)",
          "stroke-width": "2.6",
          "stroke-linecap": "round"
        })
      ),
    h.span.class("text-[0.95rem] font-semibold tracking-tight").children(
      "ui-effect-sdk"
    )
  )
