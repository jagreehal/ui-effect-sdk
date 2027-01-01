// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** The box, centered. Add `class: "border"` for a dashed outline: `Empty(h).children(EmptyHeader(h).children(...), EmptyContent(h).children(...))`. */
export const Empty = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-dashed p-6 text-center text-balance wrap-anywhere",
      options.class
    )
  )

/** The icon, the title and the sentence. */
export const EmptyHeader = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("flex max-w-sm flex-col items-center gap-2", options.class))

const media = {
  default: "bg-transparent",
  icon:
    "bg-muted text-foreground size-8 rounded-lg [&_svg:not([class*='size-'])]:size-4"
} as const

/** What sits above the title: `EmptyMedia(h, { variant: "icon" }).children(Icon(h, InboxIcon))`. */
export const EmptyMedia = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly variant?: keyof typeof media | undefined } =
    {}
) =>
  h.div.class(
    cn(
      "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
      media[options.variant ?? "default"],
      options.class
    )
  )

/** What is missing. */
export const EmptyTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("text-sm font-medium tracking-tight", options.class))

/** Why, and what to do about it. */
export const EmptyDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div.class(
    cn(
      "text-muted-foreground [@media(hover:hover)]:[&>a:hover]:text-primary text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4",
      options.class
    )
  )

/** The buttons under the header. */
export const EmptyContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance",
      options.class
    )
  )
