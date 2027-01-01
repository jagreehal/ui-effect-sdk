import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

const variants = {
  default: "bg-foreground",
  success: "bg-emerald-600 dark:bg-emerald-500",
  info: "bg-blue-600 dark:bg-blue-500",
  warning: "bg-amber-500 dark:bg-amber-400",
  destructive: "bg-destructive"
} as const

const sizes = { sm: "size-2", md: "size-2.5", lg: "size-3" } as const

export interface StatusOptions {
  readonly class?: string | undefined
  readonly variant?: keyof typeof variants | undefined
  readonly size?: keyof typeof sizes | undefined
}

/**
 * A dot. Screen readers skip it, so say the state in words beside it:
 * `h.span.children(Status(h, { variant: "success" }), "Online")`.
 */
export const Status = <Msg>(h: Html.H<Msg>, options: StatusOptions = {}) =>
  h.span
    .class(
      cn(
        "ring-background inline-grid shrink-0 place-items-center rounded-full ring-2 [&_svg]:size-4/5",
        variants[options.variant ?? "default"],
        sizes[options.size ?? "md"],
        options.class
      )
    )
    .attr("aria-hidden", "true")
