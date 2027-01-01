// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

// A menu, select or popover has no box of its own, so its trigger takes the joined corners.
const orientations = {
  horizontal:
    "flex-row *:not-first:rounded-s-none *:not-first:border-s-0 *:not-last:rounded-e-none [&>*:not(:first-child)_[aria-haspopup]]:rounded-s-none [&>*:not(:first-child)_[aria-haspopup]]:border-s-0 [&>*:not(:last-child)_[aria-haspopup]]:rounded-e-none",
  vertical:
    "flex-col *:not-first:rounded-t-none *:not-first:border-t-0 *:not-last:rounded-b-none [&>*:not(:first-child)_[aria-haspopup]]:rounded-t-none [&>*:not(:first-child)_[aria-haspopup]]:border-t-0 [&>*:not(:last-child)_[aria-haspopup]]:rounded-b-none [&>[role=none]]:h-px [&>[role=none]]:w-auto"
} as const

/**
 * Buttons joined into one control. They need a border, or a `ButtonGroupSeparator` between them:
 * `ButtonGroup(h).attr("aria-label", "Zoom").children(Button(h, { variant: "outline" }).children("In"), Button(h, { variant: "outline" }).children("Out"))`.
 */
export const ButtonGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly orientation?: keyof typeof orientations | undefined
  } = {}
) =>
  h.div
    .class(
      cn(
        "flex w-fit items-stretch **:focus-visible:relative **:focus-visible:z-10 [&>input]:flex-1",
        orientations[options.orientation ?? "horizontal"],
        options.class
      )
    )
    .attr("role", "group")

/** Joined groups, spaced apart in one toolbar. */
export const ButtonGroupRow = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.div.class(cn("flex w-fit flex-wrap gap-2", options.class))

/** Text or an icon in the group: `ButtonGroupText(h).children("Page 2")`. */
export const ButtonGroupText = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "bg-muted flex items-center gap-2 rounded-lg border px-2.5 text-sm font-medium [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
      options.class
    )
  )

/** A line between two buttons that have no border. */
export const ButtonGroupSeparator = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(cn("bg-border w-px shrink-0 self-stretch", options.class)).attr(
    "role",
    "none"
  )
