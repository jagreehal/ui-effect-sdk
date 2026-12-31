import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { DirectionProvider } from "effect/ui/kit"

/** Effect UI's provider, for a `view` of your own. It writes no `dir`. */
export { DirectionProvider }

/**
 * A region that reads from the left or the right. It sets `dir`, which the
 * browser and ui-sdk follow, and tells the Effect UI components inside:
 * `Direction(h, { direction: "rtl", children: [Menu(h)] })`.
 */
export const Direction = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly direction: "ltr" | "rtl"
    readonly children: View.Children<Msg, never>
  }
) =>
  DirectionProvider(h, {
    props: { direction: options.direction },
    view: ({ direction }) =>
      h.div.class(options.class).attr("dir", direction).children(
        ...options.children
      )
  })
