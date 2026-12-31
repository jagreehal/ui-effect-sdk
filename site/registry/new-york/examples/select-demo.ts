// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/select" and import "@ui-sdk/web/field"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel
} from "@/registry/new-york/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "@/registry/new-york/ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Slot = Schema.Literals(["mon-am", "mon-pm", "tue-am", "tue-pm", "sun"])

const days = [
  {
    day: "Monday",
    slots: [
      { value: "mon-am", label: "Monday morning" },
      { value: "mon-pm", label: "Monday evening" }
    ]
  },
  {
    day: "Tuesday",
    slots: [
      { value: "tue-am", label: "Tuesday morning" },
      { value: "tue-pm", label: "Tuesday evening" }
    ]
  }
] as const

const labelOf = (slot: string) =>
  days.flatMap(({ slots }) => [...slots]).find(({ value }) => value === slot)
    ?.label

const SelectDemoMessage = UiSchema.TaggedEnum({
  ChoseSlot: { slot: Schema.NullOr(Slot) }
})

export const SelectDemo = Html.component({
  name: "SelectDemo",
  model: Schema.Struct({
    slot: Schema.NullOr(Slot),
    refused: Schema.Boolean
  }),
  message: SelectDemoMessage
}).make({
  init: () => ({ slot: null, refused: false }),
  update: {
    // Refused: Monday evening is full, so the last choice stays.
    ChoseSlot: ($, { slot }) =>
      slot === "mon-pm"
        ? $.evolve({ refused: () => true })
        : $.evolve({ slot: () => slot, refused: () => false })
  },
  view: (h, model) =>
    Field(h, { class: "max-w-60" })
      .attr("invalid", model.refused ? "" : undefined)
      .children(
        FieldLabel(h).children("Delivery slot"),
        Select(h)
          .class("block w-full")
          .attr("placeholder", "Pick a slot")
          .pipe(
            Select.value(
              Schema.NullOr(Slot),
              model.slot,
              (slot) => SelectDemoMessage.ChoseSlot({ slot })
            )
          )
          .children(
            SelectTrigger(h, { class: "w-full" }).children(SelectValue(h)),
            SelectContent(h).children(
              ...days.flatMap(({ day, slots }) => [
                SelectGroup(h).children(
                  SelectLabel(h).children(day),
                  ...slots.map(({ label, value }) =>
                    SelectItem(h).attr("value", value).children(label)
                  )
                ),
                SelectSeparator(h)
              ]),
              SelectItem(h).attrs({ value: "sun", disabled: "" }).children(
                "Sunday (closed)"
              )
            )
          ),
        FieldError(h).children("Monday evening just filled up. Pick another."),
        FieldDescription(h).children(
          model.slot === null
            ? "No slot booked yet."
            : `Booked: ${labelOf(model.slot) ?? model.slot}.`
        )
      )
})
