// MIT License, Copyright (c) 2026 Shadcn Labs.
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  Field as FieldElement,
  FieldDescription as FieldDescriptionElement,
  FieldError as FieldErrorElement,
  FieldGroup as FieldGroupElement,
  FieldLabel as FieldLabelElement,
  FieldSet as FieldSetElement
} from "ui-effect-sdk/field"

interface ClassOption {
  readonly class?: string | undefined
}

const orientations = {
  vertical: "flex-col",
  horizontal:
    "flex-row items-center has-[>[data-slot=field-content]]:items-start",
  responsive:
    "flex-col @md/field-group:flex-row @md/field-group:items-center @md/field-group:has-[>[data-slot=field-content]]:items-start"
} as const

/**
 * One control with its label, hint and error, tied together with no ids:
 * `Field(h).attr("invalid", model.taken ? "" : undefined).children(FieldLabel(h).children("Email"), Input.text(...), FieldError(h).children("Taken."))`.
 * The control is any ui-sdk one, or a native `<input>`, `<select>` or `<textarea>`.
 * `responsive` is a column until its `FieldGroup` is 28rem wide.
 * Register its elements once: `import "@ui-sdk/web/field"`.
 */
export const Field = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly orientation?: keyof typeof orientations | undefined
  } = {}
) =>
  FieldElement(h).class(
    cn(
      "group/field flex w-full gap-2 *:[ui-input,ui-textarea]:block *:[ui-input,ui-textarea]:w-full",
      orientations[options.orientation ?? "vertical"],
      options.class
    )
  )

/** Names the field's control. Pressing it focuses or toggles the control. */
export const FieldLabel = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  FieldLabelElement(h).class(
    cn(
      "flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none data-invalid:text-destructive data-disabled:opacity-50",
      options.class
    )
  )

/** The hint under a control. Screen readers read it with the control. */
export const FieldDescription = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  FieldDescriptionElement(h).class(
    cn(
      "text-muted-foreground block text-start text-sm leading-normal font-normal",
      options.class
    )
  )

/** Shows only while its field is invalid. With no text of its own, it shows the browser's message. */
export const FieldError = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  FieldErrorElement(h).class(
    cn(
      "text-destructive block text-start text-sm font-normal not-[:defined]:hidden [&[hidden]]:hidden",
      options.class
    )
  )

/** Stacks a label and its description beside the control of a horizontal field. */
export const FieldContent = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.div.class(
    cn("flex min-w-0 flex-1 flex-col gap-0.5 leading-snug", options.class)
  ).attr("data-slot", "field-content")

/** Stacks fields, evenly spaced. */
export const FieldGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  FieldGroupElement(h).class(
    cn(
      "@container/field-group flex w-full flex-col gap-5",
      options.class
    )
  )

/**
 * Controls that answer one question, in a native `<fieldset>`:
 * `FieldSet(h).children(FieldLegend(h).children("Address"), ...)`.
 * `.attr("disabled", "")` disables every control inside.
 */
export const FieldSet = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.fieldset.class(cn("flex w-full min-w-0 flex-col gap-4", options.class))
    .forward((set) => FieldSetElement(h)(set))

/** Names its `FieldSet`. Put it first. */
export const FieldLegend = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.legend.class(cn("mb-3 text-base font-medium", options.class))

/**
 * A card that is the label of the radio, checkbox or switch in it, tinted while that is on:
 * `FieldCard(h).children(FieldContent(h).children(FieldTitle(h).children("Pro"), "For teams"), RadioGroupItem(h).attr("value", "pro"))`.
 */
export const FieldCard = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.label.class(
    cn(
      "has-data-checked:bg-primary/5 has-data-checked:border-primary/30 dark:has-data-checked:bg-primary/10 not-has-data-disabled:hover:bg-muted/50 has-data-disabled:opacity-60 flex w-full items-start gap-2 rounded-lg border p-2.5 text-sm transition-colors select-none",
      options.class
    )
  )

/** The title of a `FieldCard`, which is already the label. */
export const FieldTitle = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  h.span.class(cn("text-sm leading-snug font-medium", options.class))
