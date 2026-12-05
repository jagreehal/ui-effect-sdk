import { Icon } from "#site/lib/icon"
import { MinusIcon, MoveHorizontalIcon, PlusIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldDescription, FieldLabel } from "ui-effect-sdk/field"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor
} from "ui-effect-sdk/number-input"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["number-input", "field"]

const MAX_SEATS = 25

const Seats = Schema.NullOr(Schema.Finite)

const Message = UiSchema.TaggedEnum({
  ChangedSeats: { seats: Seats, source: Schema.String }
})

export const Demo = Html.component({
  name: "NumberInputDemo",
  model: Schema.Struct({ seats: Seats, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ seats: 5, source: "none yet" }),
  update: {
    // Clamped to the plan's limit, whatever the input asked for.
    ChangedSeats: ($, { seats, source }) =>
      $.evolve({
        seats: () => (seats === null ? null : Math.min(seats, MAX_SEATS)),
        source: () => source
      })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        NumberInput(h)
          .attr("min", "1")
          .pipe(
            NumberInput.value(
              model.seats,
              (seats, { source }) => Message.ChangedSeats({ seats, source })
            )
          )
          .children(
            NumberInputScrubArea(h).attr("pixels-per-step", "4").children(
              FieldLabel(h)("Seats"),
              NumberInputScrubAreaCursor(h)(Icon(h, MoveHorizontalIcon))
            ),
            NumberInputGroup(h)(
              NumberInputDecrement(h)(
                h.button.attr("type", "button").attr(
                  "aria-label",
                  "Remove a seat"
                ).children(Icon(h, MinusIcon))
              ),
              NumberInputControl(h)(h.input),
              NumberInputIncrement(h)(
                h.button.attr("type", "button").attr("aria-label", "Add a seat")
                  .children(Icon(h, PlusIcon))
              )
            )
          ),
        FieldDescription(h)(`Your plan includes up to ${MAX_SEATS} seats.`)
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.seats ?? "empty"}, last change from ${model.source}`
      )
    )
})
