import { Icon } from "@/registry/new-york/lib/icon"
import {
  ChevronLeftIcon,
  ChevronRightIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"
import {
  Calendar,
  CalendarGrid,
  CalendarHeading,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarYearSelect
} from "ui-effect-sdk/calendar"

/** `Calendar.value` and `Calendar.month` bind it to the Model. Register its elements once: `import "@ui-sdk/web/calendar"`. */
export { Calendar }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The calendar's frame, holding a `CalendarHeader` and a `CalendarDays`:
 * `CalendarRoot(h).attrs({ "aria-label": "Check-in", today: "2026-03-14" }).pipe(Calendar.value(...))`.
 * Every month takes six weeks, so its height never changes.
 */
export const CalendarRoot = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Calendar(h)
    .class(
      cn(
        "bg-card text-card-foreground flex w-fit max-w-full flex-col gap-2 rounded-xl border p-3 text-sm",
        options.class
      )
    )
    .attrs({ "fixed-weeks": "", "weekday-format": "two-letter" })

const select =
  "[&_select]:border-input [&_select]:bg-card [&_select]:focus-visible:ring-ring/50 border-input bg-card focus-visible:ring-ring/50 h-7 rounded-md text-base md:text-sm font-medium outline-none focus-visible:ring-3"

/**
 * The month's name between two arrows. `caption: "select"` puts a month and a
 * year menu in its place, for a date far from today: the years run from the
 * root's `min` to its `max`.
 */
export const CalendarHeader = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly caption?: "label" | "select" | undefined
  } = {}
) =>
  h.div
    .class(cn("flex items-center justify-between gap-1", options.class))
    .children(
      CalendarPrevious(h)(
        Button(h, { variant: "ghost", size: "icon-sm" }).children(
          Icon(h, ChevronLeftIcon, { class: "size-4 rtl:rotate-180" })
        )
      ),
      CalendarHeading(h).class(
        options.caption === "select" ? "sr-only" : "font-medium"
      ),
      options.caption === "select"
        ? h.span.key("selects").class("flex gap-1.5").children(
          CalendarMonthSelect(h).class(select),
          CalendarYearSelect(h).class(select)
        )
        : null,
      CalendarNext(h)(
        Button(h, { variant: "ghost", size: "icon-sm" }).children(
          Icon(h, ChevronRightIcon, { class: "size-4 rtl:rotate-180" })
        )
      )
    )

/** The weekdays and the weeks. ui-sdk draws the days, so these classes reach them from the grid. */
export const CalendarDays = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  CalendarGrid(h).class(
    cn(
      // The size it has once ui-sdk has drawn the days, so nothing jumps.
      "table min-h-[15.75rem] w-[15.75rem] border-separate border-spacing-x-0 border-spacing-y-0.5",
      "**:data-[slot=calendar-weekday]:text-muted-foreground **:data-[slot=calendar-weekday]:h-8 **:data-[slot=calendar-weekday]:w-9 **:data-[slot=calendar-weekday]:text-center **:data-[slot=calendar-weekday]:align-middle **:data-[slot=calendar-weekday]:text-xs",
      "[&_ui-calendar-day]:h-9 [&_ui-calendar-day]:w-9 [&_ui-calendar-day]:cursor-default [&_ui-calendar-day]:rounded-lg [&_ui-calendar-day]:text-center [&_ui-calendar-day]:align-middle [&_ui-calendar-day]:tabular-nums [&_ui-calendar-day]:outline-none [&_ui-calendar-day]:select-none",
      "[@media(hover:hover)]:[&_ui-calendar-day:hover]:bg-muted [&_ui-calendar-day:focus-visible]:ring-ring/50 [&_ui-calendar-day:focus-visible]:relative [&_ui-calendar-day:focus-visible]:ring-3",
      "[&_ui-calendar-day[data-outside]]:text-muted-foreground/60 [&_ui-calendar-day[data-today]]:font-semibold [&_ui-calendar-day[data-today]]:underline [&_ui-calendar-day[data-today]]:underline-offset-4",
      "[&_ui-calendar-day[data-selected]:not([data-range-middle])]:bg-primary [&_ui-calendar-day[data-selected]:not([data-range-middle])]:text-primary-foreground",
      "[&_ui-calendar-day[data-range-middle]]:bg-muted [&_ui-calendar-day[data-range-middle]]:text-foreground [&_ui-calendar-day[data-range-middle]]:rounded-none [&_ui-calendar-day[data-range-start]:not([data-range-end])]:rounded-e-none [&_ui-calendar-day[data-range-end]:not([data-range-start])]:rounded-s-none",
      "[&_ui-calendar-day[data-disabled]]:text-muted-foreground/60 [&_ui-calendar-day[data-disabled]:hover]:bg-transparent [&_ui-calendar-day[data-unavailable]]:text-muted-foreground/60 [&_ui-calendar-day[data-unavailable]]:line-through [&_ui-calendar-day[data-unavailable]:hover]:bg-transparent",
      options.class
    )
  )
