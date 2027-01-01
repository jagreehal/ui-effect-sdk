// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** One sender's messages in a row, closer together: `MessageGroup(h).children(Message(h)..., Message(h)...)`. */
export const MessageGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex w-full min-w-0 flex-col gap-2", options.class)).attr(
    "data-slot",
    "message-group"
  )

/**
 * One turn of a chat. `align: "end"` puts it on your own side:
 * `Message(h, { align: "end" }).children(MessageAvatar(h)..., MessageContent(h).children(Bubble(h)...))`.
 */
export const Message = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly align?: "start" | "end" | undefined } = {}
) =>
  h.div
    .class(
      cn(
        "group/message relative flex w-full min-w-0 gap-2 text-sm data-[align=end]:flex-row-reverse",
        options.class
      )
    )
    .attrs({
      "data-slot": "message",
      "data-align": options.align ?? "start"
    })

/** The sender's picture, level with the last bubble. Leave it empty to keep a group's bubbles lined up. */
export const MessageAvatar = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "flex w-8 shrink-0 items-center justify-center self-end group-has-data-[slot=message-footer]/message:-translate-y-8",
      options.class
    )
  ).attr("data-slot", "message-avatar")

/** The header, the bubbles and the footer, stacked on the message's side. */
export const MessageContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "flex w-full min-w-0 flex-col gap-2 wrap-break-word group-data-[align=end]/message:items-end",
      options.class
    )
  ).attr("data-slot", "message-content")

/** The sender's name, above the bubble. */
export const MessageHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "text-muted-foreground flex max-w-full min-w-0 items-center px-3 text-xs font-medium",
      options.class
    )
  ).attr("data-slot", "message-header")

/** A time, a receipt or the actions, below the bubble. */
export const MessageFooter = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "text-muted-foreground flex min-h-6 max-w-full min-w-0 items-center gap-1 px-3 text-xs font-medium",
      options.class
    )
  ).attr("data-slot", "message-footer")
