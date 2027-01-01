import { cn } from "@/registry/new-york/lib/utils"
import { Badge } from "@/registry/new-york/ui/badge"
import type { Html } from "effect/ui/html"

interface ClassOption {
  readonly class?: string | undefined
}

/** The pill's classes, for a button: `h.button.class(announcementClass())`. */
export const announcementClass = (options: ClassOption = {}): string =>
  cn(
    "bg-background text-foreground flex w-fit max-w-full items-center gap-2 rounded-full border py-1 ps-3 pe-3 text-sm has-data-[slot=badge]:ps-1 [a&]:focus-visible:ring-ring/50 [a&]:hover:bg-muted [a&]:transition-colors [a&]:outline-none [a&]:focus-visible:ring-3",
    options.class
  )

/**
 * A pill with one line of news. Screen readers read a change to it when they next pause:
 * `Announcement(h).children(AnnouncementBadge(h, { variant: "info" }).children("Notice"), AnnouncementTitle(h).children("..."))`.
 */
export const Announcement = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(announcementClass(options)).attr("role", "status")

/** The whole pill as one link: `AnnouncementLink(h).attr("href", "/changelog").children(...)`. */
export const AnnouncementLink = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.a.class(announcementClass(options))

const tones = {
  default: "",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  success:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  warning: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
  destructive: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"
} as const

/** The kind of news. */
export const AnnouncementBadge = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & { readonly variant?: keyof typeof tones | undefined } =
    {}
) => Badge(h, { class: cn(tones[options.variant ?? "default"], options.class) })

/** The news, cut off when it doesn't fit on one line. */
export const AnnouncementTitle = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) => h.span.class(cn("min-w-0 truncate", options.class))
