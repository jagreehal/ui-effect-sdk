import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem
} from "ui-effect-sdk/segmented-control"

/** The binding: `SegmentedControl.value` ties the group to the Model. */
export { SegmentedControl }

const variants = {
  default:
    "[&>ui-segmented-control-indicator]:bg-muted [&>ui-segmented-control-indicator]:rounded-lg [&>ui-segmented-control-indicator]:h-(--segmented-control-indicator-height)",
  underline:
    "border-b [&>ui-segmented-control-indicator]:bg-foreground [&>ui-segmented-control-indicator]:-mb-px [&>ui-segmented-control-indicator]:h-0.5 [&>ui-segmented-control-indicator]:translate-y-[calc(var(--segmented-control-indicator-height)-1px)]"
} as const

/**
 * A row of options with a highlight that slides to the chosen one:
 * `SegmentGroup(h).attr("aria-label", "View").pipe(SegmentedControl.value(model.view, (view) => Message.ChoseView({ view }))).children(SegmentGroupItem(h).attr("value", "list").children("List"))`.
 * Register its elements once: `import "@ui-sdk/web/segmented-control"`.
 */
export const SegmentGroup = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    readonly variant?: keyof typeof variants | undefined
  } = {}
) =>
  SegmentedControl(h)
    .class(
      cn(
        "relative isolate flex w-fit max-w-full items-center gap-1 data-disabled:opacity-50",
        variants[options.variant ?? "default"],
        options.class
      )
    )
    .forward((group) =>
      group.children(
        // Where it goes is measured from the left, so `left` fits both directions.
        SegmentedControlIndicator(h).class(
          "absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 block w-(--segmented-control-indicator-width) not-data-visible:hidden transition-[left,top,width] duration-200 data-[activation-direction=none]:transition-none motion-reduce:transition-none"
        )
      )
    )

/** One option: `SegmentGroupItem(h).attr("value", "grid").children("Grid")`. */
export const SegmentGroupItem = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  SegmentedControlItem(h).class(
    cn(
      "text-muted-foreground hover:text-foreground data-checked:text-foreground focus-visible:ring-ring/50 inline-flex h-8 cursor-default items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
      options.class
    )
  )
