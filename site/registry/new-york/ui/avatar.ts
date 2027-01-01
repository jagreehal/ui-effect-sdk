// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Avatar as AvatarElement,
  AvatarFallback as AvatarFallbackElement
} from "ui-effect-sdk/avatar"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A round picture with initials behind it:
 * `Avatar(h).children(h.img.attrs({ src, alt }), AvatarFallback(h).children("KM"))`.
 * Register its elements once: `import "@ui-sdk/web/avatar"`.
 */
export const Avatar = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly size?: "sm" | "default" | "lg" | undefined
  } = {}
) =>
  AvatarElement(h)
    .class(
      cn(
        "group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border data-[size=lg]:size-10 data-[size=sm]:size-6 [&>img]:aspect-square [&>img]:size-full [&>img]:rounded-full [&>img]:object-cover",
        options.class
      )
    )
    .attr("data-size", options.size ?? "default")

/** What shows until the picture loads, or without one. */
export const AvatarFallback = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  AvatarFallbackElement(h).class(
    cn(
      "bg-muted text-muted-foreground flex size-full items-center justify-center rounded-full text-sm group-data-[size=sm]/avatar:text-xs [&[hidden]]:hidden",
      options.class
    )
  )

/** A dot or count on the avatar's corner. */
export const AvatarBadge = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(
    cn(
      "bg-primary text-primary-foreground ring-background absolute end-0 bottom-0 z-10 grid size-2.5 place-items-center rounded-full ring-2",
      options.class
    )
  )

/** Avatars that overlap. */
export const AvatarGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn(
      "*:ring-background flex -space-x-2 *:ring-2 rtl:space-x-reverse",
      options.class
    )
  )

/** The `+3` that ends an `AvatarGroup`. */
export const AvatarGroupCount = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span.class(
    cn(
      "bg-muted text-muted-foreground relative flex size-8 shrink-0 items-center justify-center rounded-full text-sm",
      options.class
    )
  )
