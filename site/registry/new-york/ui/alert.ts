// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

const variants = {
  default: "bg-card text-card-foreground",
  destructive:
    "bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90"
} as const

/**
 * A callout, with an optional icon first:
 * `Alert(h, { variant: "destructive" }).children(Icon(h, CircleAlertIcon), AlertTitle(h).children("Error"), AlertDescription(h).children("..."))`.
 * Screen readers interrupt for it when it appears; for news that can wait, add `.attr("role", "status")`.
 */
export const Alert = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly variant?: keyof typeof variants | undefined
  } = {}
) =>
  h.div
    .class(
      cn(
        "group/alert relative grid wrap-anywhere w-full gap-0.5 rounded-lg border px-2.5 py-2 text-start text-sm has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 has-data-[slot=alert-action]:pe-18 [&>svg]:row-span-2 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
        variants[options.variant ?? "default"],
        options.class
      )
    )
    .attrs({ "data-slot": "alert", role: "alert" })

/** The alert's first line. */
export const AlertTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div
    .class(cn("font-medium group-has-[>svg]/alert:col-start-2", options.class))
    .attr("data-slot", "alert-title")

/** What happened and what to do about it. */
export const AlertDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.div
    .class(
      cn(
        "text-muted-foreground [&_a]:hover:text-foreground text-sm text-pretty group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-4",
        options.class
      )
    )
    .attr("data-slot", "alert-description")

/** A control in the top corner: `AlertAction(h).children(Button(h, { size: "xs" }).children("Undo"))`. */
export const AlertAction = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(cn("absolute end-2 top-2", options.class)).attr(
    "data-slot",
    "alert-action"
  )
