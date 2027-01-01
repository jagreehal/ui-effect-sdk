import { Icon } from "@/registry/new-york/lib/icon"
import { CalendarIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { CalendarDays, CalendarHeader } from "@/registry/new-york/ui/calendar"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  DatePicker,
  DatePickerContent,
  DatePickerPreset as DatePickerPresetElement,
  DatePickerTrigger
} from "ui-effect-sdk/date-picker"

/**
 * `DatePicker.value` and `DatePicker.open` bind it to the Model. Close it in
 * `update` once a day is picked, since ui-sdk leaves that to the Model.
 * Register its elements once: `import "@ui-sdk/web/date-picker"`.
 */
export { DatePicker }

interface ClassOption {
  readonly class?: string | undefined
}

/** The picker, holding a `DatePickerButton` and a `DatePickerPanel`. */
export const DatePickerRoot = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  DatePicker(h)
    .class(cn("block w-full", options.class))
    .attrs({ "fixed-weeks": "", "weekday-format": "two-letter" })

/** Opens the calendar and shows the date: `DatePickerButton(h, { label: "Due date", text: "16 October 2026" })`. Without `text` it shows the placeholder. */
export const DatePickerButton = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly label: string
    readonly text?: string | undefined
    readonly placeholder?: string | undefined
  }
) => {
  const text = options.text ?? options.placeholder ?? "Pick a date"

  return DatePickerTrigger(h)(
    Button(h, {
      variant: "outline",
      class: cn(
        "w-full justify-between font-normal",
        options.text === undefined && "text-muted-foreground",
        options.class
      )
    })
      .attr("aria-label", `${options.label}: ${text}`)
      .children(
        h.span.class("truncate").children(text),
        Icon(h, CalendarIcon, { class: "text-muted-foreground" })
      )
  )
}

/** The month in a popup. Its children go under the days, such as a row of `DatePickerPreset`s. */
export const DatePickerPanel = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly caption?: "label" | "select" | undefined
  } = {},
  ...footer: View.Children<Msg, never>
) =>
  DatePickerContent(h)
    .class(
      cn(
        "bg-popover text-popover-foreground ring-foreground/10 z-50 flex w-fit max-w-(--available-width) flex-col gap-2 rounded-xl p-3 text-sm shadow-md ring-1 origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none not-[:defined]:hidden [&[hidden]]:hidden",
        options.class
      )
    )
    .attr("hidden", "")
    .children(
      CalendarHeader(h, { caption: options.caption }),
      CalendarDays(h),
      ...footer
    )

/** A date one press away: `DatePickerPreset(h, { value: "2026-10-19", text: "Next Monday" })`. */
export const DatePickerPreset = <Msg>(
  h: Html.H<Msg>,
  options: { readonly value: string; readonly text: string }
) =>
  DatePickerPresetElement(h)
    .key(options.value)
    .attr("value", options.value)
    .children(
      Button(h, { variant: "secondary", size: "sm" }).children(options.text)
    )
