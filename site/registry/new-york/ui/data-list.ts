import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * Labels and values that describe one record. `vertical` puts each label
 * above its value, for a narrow column. `divide-y` in `class` draws lines:
 *
 * `DataList(h).children(DataListItem(h).children(DataListLabel(h).children("Plan"), DataListValue(h).children("Pro")))`
 */
export const DataList = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly orientation?: "horizontal" | "vertical" | undefined
  } = {}
) =>
  h.dl
    .class(cn("group/data-list flex w-full flex-col text-sm", options.class))
    .attr("data-orientation", options.orientation ?? "horizontal")

/** One label and its value. */
export const DataListItem = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "flex min-w-0 items-center gap-4 py-2 group-data-[orientation=vertical]/data-list:flex-col group-data-[orientation=vertical]/data-list:items-start group-data-[orientation=vertical]/data-list:gap-0.5",
      options.class
    )
  )

/** The label. Every one is as wide, so the values line up. */
export const DataListLabel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.dt.class(
    cn(
      "text-muted-foreground flex w-24 shrink-0 items-center gap-1.5 group-data-[orientation=vertical]/data-list:w-auto [&_svg]:size-3.5",
      options.class
    )
  )

/** The value: text, a badge or a link. Long words wrap. */
export const DataListValue = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.dd.class(cn("min-w-0 flex-1 wrap-anywhere", options.class))
