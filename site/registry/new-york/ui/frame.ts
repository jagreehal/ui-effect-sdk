import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** The tinted shell: `Frame(h).children(FrameHeader(h)..., FramePanel(h)..., FrameFooter(h)...)`. */
export const Frame = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.section
    .class(
      cn(
        "bg-muted flex w-full flex-col gap-1 rounded-2xl p-1 text-sm wrap-anywhere",
        options.class
      )
    )
    .attr("data-slot", "frame")

/** `FrameHeader(h).children(FrameTitle(h).children("Billing"), FrameDescription(h).children("..."))`. */
export const FrameHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.header.class(cn("flex flex-col gap-0.5 px-4 py-3", options.class)).attr(
    "data-slot",
    "frame-header"
  )

/** The section's heading, an `h2`. */
export const FrameTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.h2.class(cn("text-foreground text-sm font-semibold", options.class)).attr(
    "data-slot",
    "frame-title"
  )

/** Muted text below the title. */
export const FrameDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.p.class(cn("text-muted-foreground text-sm", options.class)).attr(
    "data-slot",
    "frame-description"
  )

/** One surface inside the frame. Put several one after another. */
export const FramePanel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(
      cn(
        "bg-background text-foreground rounded-xl border p-4",
        options.class
      )
    )
    .attr("data-slot", "frame-panel")

/** The row below the panels, on the tint. */
export const FrameFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.footer
    .class(
      cn(
        "text-muted-foreground flex flex-wrap items-center justify-between gap-2 px-4 py-3",
        options.class
      )
    )
    .attr("data-slot", "frame-footer")
