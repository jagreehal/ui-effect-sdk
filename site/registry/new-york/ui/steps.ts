import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import type { Html } from "effect/ui/html"
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger
} from "ui-effect-sdk/stepper"

/** Binds the current step to the Model: `Steps(h).pipe(Stepper.value(model.step, (step) => Message.ChoseStep({ step })))`. */
export { Stepper }

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * The root. `.attr("orientation", "vertical")` runs the steps down the side.
 * Name it with `aria-label`. Register its elements once: `import "@ui-sdk/web/stepper"`.
 */
export const Steps = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  Stepper(h).class(
    cn(
      "flex w-full min-w-0 flex-col gap-4 [&[orientation=vertical]]:flex-row [&[orientation=vertical]]:gap-6",
      options.class
    )
  )

/** The row, or column, of steps. */
export const StepsList = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  StepperList(h).class(
    cn(
      "flex w-full items-start gap-2 in-[ui-stepper[orientation=vertical]]:w-fit in-[ui-stepper[orientation=vertical]]:shrink-0 in-[ui-stepper[orientation=vertical]]:flex-col in-[ui-stepper[orientation=vertical]]:gap-1",
      options.class
    )
  )

/**
 * One step: its marker, its title and the line to the next, which `last`
 * leaves out. `StepsItem(h, { value: "pay", number: 3, title: "Pay", last: true })`.
 * `completed` ticks a step that isn't before the current one.
 */
export const StepsItem = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly value: string
    readonly number: number
    readonly title: string
    readonly description?: string | undefined
    /** Drawn in place of the number. */
    readonly icon?: IconData | undefined
    readonly completed?: boolean | undefined
    readonly last?: boolean | undefined
  }
) =>
  StepperItem(h)
    .class(
      cn(
        "flex min-w-0 items-start gap-2 in-[ui-stepper[orientation=vertical]]:flex-col in-[ui-stepper[orientation=vertical]]:gap-1",
        options.last === true ? "flex-none" : "flex-1",
        options.class
      )
    )
    .attrs({
      value: options.value,
      completed: options.completed === true ? "" : undefined
    })
    .children(
      StepperTrigger(h)(
        h.button
          .class(
            "focus-visible:ring-ring/50 data-disabled:text-muted-foreground flex items-center gap-2 rounded-lg text-start text-sm outline-none focus-visible:ring-3 data-disabled:cursor-default"
          )
          .attr("type", "button")
          .children(
            StepperIndicator(h)
              .class(
                "group/indicator bg-muted text-muted-foreground data-complete:bg-primary data-complete:text-primary-foreground data-current:bg-primary data-current:text-primary-foreground grid size-8 shrink-0 place-items-center rounded-full border border-transparent text-sm font-medium tabular-nums transition-colors motion-reduce:transition-none data-upcoming:border-border [&_svg]:size-4"
              )
              .children(
                h.span.class("group-data-complete/indicator:hidden").children(
                  options.icon === undefined
                    ? String(options.number)
                    : Icon(h, options.icon)
                ),
                Icon(h, CheckIcon, {
                  class: "hidden group-data-complete/indicator:block"
                })
              ),
            h.span.class("flex flex-col").children(
              StepperTitle(h).class("leading-tight font-medium").children(
                options.title
              ),
              options.description !== undefined &&
                StepperDescription(h).class(
                  "text-muted-foreground hidden text-xs sm:block"
                ).children(options.description)
            )
          )
      ),
      options.last !== true &&
        StepperSeparator(h).class(
          "bg-border data-complete:bg-primary mt-[15px] h-0.5 min-w-3 flex-1 rounded-full transition-colors motion-reduce:transition-none in-[ui-stepper[orientation=vertical]]:ms-[15px] in-[ui-stepper[orientation=vertical]]:mt-0 in-[ui-stepper[orientation=vertical]]:h-6 in-[ui-stepper[orientation=vertical]]:w-0.5 in-[ui-stepper[orientation=vertical]]:min-w-0 in-[ui-stepper[orientation=vertical]]:flex-none"
        )
    )

/** What a step shows while it is current. Pass `current` when a page can load on a later step, so server-rendered markup shows that one. */
export const StepsContent = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly value: string
    readonly current?: boolean | undefined
  }
) =>
  StepperPanel(h).attr("value", options.value).class(
    cn(
      "block min-w-0 flex-1 rounded-lg border p-4 text-sm [&[hidden]]:hidden",
      options.current === undefined
        ? "[ui-stepper-panel:not(:defined)~&]:hidden"
        : !options.current && "not-[:defined]:hidden",
      options.class
    )
  )

const step = "data-disabled:pointer-events-none data-disabled:opacity-50"

/** One step back. It does nothing on the first. */
export const StepsPrevious = <Msg>(h: Html.H<Msg>, text = "Back") =>
  StepperPrevious(h)(
    Button(h, { variant: "outline", class: step }).children(
      Icon(h, ChevronLeftIcon, { class: "rtl:rotate-180" }),
      text
    )
  )

/** One step on. It does nothing on the last. */
export const StepsNext = <Msg>(h: Html.H<Msg>, text = "Next") =>
  StepperNext(h)(
    Button(h, { class: step }).children(
      text,
      Icon(h, ChevronRightIcon, { class: "rtl:rotate-180" })
    )
  )
