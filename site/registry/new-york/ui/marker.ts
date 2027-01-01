// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

const markerVariantsByVariant = {
  default: "",
  separator:
    "before:h-px before:min-w-0 before:flex-1 before:bg-border after:h-px after:min-w-0 after:flex-1 after:bg-border before:mr-1 after:ml-1",
  border: "border-b border-border pb-2"
} as const

export interface MarkerVariants {
  readonly variant?: keyof typeof markerVariantsByVariant | undefined
}

export const markerVariants = (options: MarkerVariants = {}): string =>
  cn(
    "gap-2 text-sm text-muted-foreground [a]:hover:text-foreground [a]:underline-offset-3 [a]:underline [&_svg:not([class*='size-'])]:size-4 min-h-4 [a]:min-h-6 text-left group/marker relative flex w-full items-center",
    markerVariantsByVariant[options.variant ?? "default"]
  )

/**
 * A line in a conversation that isn't a message, such as "Today" or
 * "Alex joined". For a link, use the classes on their own:
 * `h.a.class(markerVariants()).attr("href", "/log")`.
 */
export const Marker = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & MarkerVariants = {}
) =>
  h.div
    .class(cn(markerVariants({ variant: options.variant }), options.class))
    .attrs({
      "data-slot": "marker",
      "data-variant": options.variant ?? "default"
    })

export const MarkerIcon = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(
    cn("size-4 [&_svg:not([class*='size-'])]:size-4 shrink-0", options.class)
  ).attrs({ "data-slot": "marker-icon", "aria-hidden": "true" })

export const MarkerContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(
    cn(
      "group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center *:[a]:hover:text-foreground *:[a]:underline *:[a]:underline-offset-3 min-w-0 wrap-break-word",
      options.class
    )
  ).attr("data-slot", "marker-content")
