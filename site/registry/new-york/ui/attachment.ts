// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { ButtonOptions } from "@/registry/new-york/ui/button"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

const sizes = {
  default:
    "gap-2 text-sm has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2 has-data-[slot=attachment-media]:p-2",
  sm:
    "gap-2 text-xs has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5",
  xs:
    "gap-1.5 rounded-lg text-xs has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1"
} as const

const orientations = {
  horizontal: "min-w-40 items-center",
  vertical: "w-28 flex-col"
} as const

/**
 * A file as a card: its icon or picture, its name and its actions. `state`
 * only sets the look, so say it in the description too:
 * `Attachment(h, { state: "uploading" }).children(AttachmentMedia(h)..., AttachmentContent(h).children(AttachmentTitle(h)..., AttachmentDescription(h)...), AttachmentActions(h)...)`.
 */
export const Attachment = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly state?: "idle" | "uploading" | "error" | "done" | undefined
    readonly size?: keyof typeof sizes | undefined
    readonly orientation?: keyof typeof orientations | undefined
  } = {}
) =>
  h.div
    .class(
      cn(
        "group/attachment bg-card text-card-foreground data-[state=error]:border-destructive/40 relative flex w-fit max-w-full min-w-0 shrink-0 rounded-xl border transition-colors data-[state=idle]:border-dashed",
        sizes[options.size ?? "default"],
        orientations[options.orientation ?? "horizontal"],
        options.class
      )
    )
    .attrs({
      "data-slot": "attachment",
      "data-state": options.state ?? "done",
      "data-size": options.size ?? "default",
      "data-orientation": options.orientation ?? "horizontal"
    })

/** The file's icon, or its picture, cropped to a square. */
export const AttachmentMedia = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "bg-muted text-foreground group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg group-data-[orientation=vertical]/attachment:w-full group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-6 group-data-[size=xs]/attachment:rounded-md [&_svg:not([class*='size-'])]:size-4 [&>img]:size-full [&>img]:object-cover",
      options.class
    )
  ).attr("data-slot", "attachment-media")

export const AttachmentContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn("max-w-full min-w-0 flex-1 leading-tight", options.class)
  ).attr("data-slot", "attachment-content")

/** The file's name, on one line. It pulses while the file uploads. */
export const AttachmentTitle = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(
    cn(
      "block max-w-full truncate font-medium group-data-[state=uploading]/attachment:animate-pulse motion-reduce:group-data-[state=uploading]/attachment:animate-none",
      options.class
    )
  )

/** Its type and size, or how the upload is going. */
export const AttachmentDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(
    cn(
      "text-muted-foreground group-data-[state=error]/attachment:text-destructive mt-0.5 block max-w-full truncate text-xs tabular-nums",
      options.class
    )
  )

/** The buttons, above an `AttachmentTrigger`. On a vertical card they sit on the picture. */
export const AttachmentActions = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "relative z-20 flex shrink-0 items-center group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:end-3 group-data-[orientation=vertical]/attachment:top-3",
      options.class
    )
  )

/** One action. Name it with its file: `.attr("aria-label", "Remove notes.md")`. */
export const AttachmentAction = <Msg>(
  h: Html.H<Msg>,
  options: ButtonOptions = {}
) =>
  Button(h, {
    ...options,
    variant: options.variant ?? "ghost",
    size: options.size ?? "icon-xs"
  })

/**
 * Covers the card, so a press anywhere opens the file. Name it:
 * `DialogTrigger(h)(AttachmentTrigger(h).attr("aria-label", "Preview notes.md"))`.
 */
export const AttachmentTrigger = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.button.class(
    cn(
      "focus-visible:ring-ring/50 hover:bg-foreground/5 absolute inset-0 z-10 cursor-pointer rounded-[inherit] outline-none focus-visible:ring-3",
      options.class
    )
  ).attr("type", "button")

/** Cards in one row that scrolls sideways and stops at each card. */
export const AttachmentGroup = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "flex w-full min-w-0 snap-x scroll-px-1 gap-3 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] *:snap-start",
      options.class
    )
  )
