import { Icon } from "@/registry/new-york/lib/icon"
import { GripVerticalIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Resizable,
  ResizableHandle as ResizableHandleElement,
  ResizablePanel as ResizablePanelElement
} from "ui-effect-sdk/resizable"

/** Binds the sizes, in percent, to the Model: `.pipe(Resizable.layout(model.layout, (layout) => Message.ResizedPanels({ layout })))`. */
export { Resizable }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The box around the panels. Give it a height. `.attr("orientation", "vertical")`
 * stacks them. Register its elements once: `import "@ui-sdk/web/resizable"`.
 */
export const ResizablePanelGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  Resizable(h)
    .class(cn("h-full w-full overflow-hidden", options.class))
    .attr("step", "5")

/** One panel. Set `min-size`, `max-size`, `default-size` and `collapsible` with `.attrs`. */
export const ResizablePanel = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  ResizablePanelElement(h).class(
    cn("min-h-0 min-w-0 overflow-hidden", options.class)
  )

/**
 * The line between two panels: drag it, or focus it and use the arrow keys,
 * Home, End and Enter. Name it with `aria-label`. `withHandle` draws a grip.
 */
export const ResizableHandle = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly withHandle?: boolean | undefined } = {}
) =>
  ResizableHandleElement(h)
    .class(
      cn(
        "group/handle bg-border focus-visible:bg-ring focus-visible:ring-ring/50 data-dragging:bg-ring data-hovering:bg-ring relative z-10 flex shrink-0 touch-none items-center justify-center outline-none transition-colors select-none focus-visible:ring-3 motion-reduce:transition-none data-disabled:pointer-events-none",
        "aria-[orientation=vertical]:w-px aria-[orientation=vertical]:cursor-col-resize aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:cursor-row-resize",
        options.class
      )
    )
    .children(
      options.withHandle === true &&
        h.div.class(
          "bg-background text-muted-foreground group-aria-[orientation=horizontal]/handle:rotate-90 flex h-4 w-3 shrink-0 items-center justify-center rounded-sm border"
        ).children(Icon(h, GripVerticalIcon, { class: "size-2.5" }))
    )
