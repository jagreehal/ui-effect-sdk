// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** One sender's run of bubbles: `BubbleGroup(h).children(Bubble(h)..., Bubble(h)...)`. */
export const BubbleGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex w-full min-w-0 flex-col gap-2", options.class)).attr(
    "data-slot",
    "bubble-group"
  )

const variants = {
  default:
    "*:data-[slot=bubble-content]:bg-primary *:data-[slot=bubble-content]:text-primary-foreground",
  secondary:
    "*:data-[slot=bubble-content]:bg-secondary *:data-[slot=bubble-content]:text-secondary-foreground",
  muted:
    "*:data-[slot=bubble-content]:bg-muted *:data-[slot=bubble-content]:text-foreground",
  tinted:
    "*:data-[slot=bubble-content]:bg-sky-100 *:data-[slot=bubble-content]:text-sky-950 dark:*:data-[slot=bubble-content]:bg-sky-950 dark:*:data-[slot=bubble-content]:text-sky-100",
  outline:
    "*:data-[slot=bubble-content]:border-border *:data-[slot=bubble-content]:bg-background",
  destructive:
    "*:data-[slot=bubble-content]:bg-destructive/10 *:data-[slot=bubble-content]:text-destructive dark:*:data-[slot=bubble-content]:bg-destructive/20",
  // No frame and no width cap: for an agent's reply.
  ghost:
    "max-w-full *:data-[slot=bubble-content]:rounded-none *:data-[slot=bubble-content]:p-0"
} as const

/**
 * A box around one chat message, on the side of whoever sent it:
 * `Bubble(h, { align: "end" }).children(BubbleContent(h).children("Hello"))`.
 * In a `Message`, the message's side decides.
 */
export const Bubble = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly variant?: keyof typeof variants | undefined
    readonly align?: "start" | "end" | undefined
  } = {}
) =>
  h.div
    .class(
      cn(
        "relative flex w-fit max-w-[80%] min-w-0 flex-col gap-1 group-data-[align=end]/message:self-end data-[align=end]:self-end",
        variants[options.variant ?? "default"],
        options.class
      )
    )
    .attrs({
      "data-slot": "bubble",
      "data-align": options.align ?? "start"
    })

/** The bubble's text. */
export const BubbleContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "w-fit max-w-full min-w-0 overflow-hidden rounded-xl border border-transparent px-3 py-2 text-sm leading-relaxed wrap-break-word",
      options.class
    )
  ).attr("data-slot", "bubble-content")

/**
 * Reactions over the bubble's bottom edge. For emoji alone, name them:
 * `BubbleReactions(h).attrs({ role: "img", "aria-label": "Reaction: thumbs up" })`.
 */
export const BubbleReactions = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "bg-muted ring-background absolute end-3 bottom-0 z-10 flex w-fit shrink-0 translate-y-3/4 items-center gap-1 rounded-full px-1.5 py-0.5 text-sm ring-3",
      options.class
    )
  ).attr("data-slot", "bubble-reactions")
