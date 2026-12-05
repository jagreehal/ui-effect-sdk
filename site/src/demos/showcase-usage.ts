import { Icon } from "#site/lib/icon"
import { MinusIcon, PlusIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldDescription, FieldLabel } from "ui-effect-sdk/field"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue
} from "ui-effect-sdk/meter"
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement
} from "ui-effect-sdk/number-input"

export const entries = ["meter", "number-input", "field"]

const MAX_SEATS = 25

const PLAN_GB = 250

const Seats = Schema.NullOr(Schema.Finite)

const Message = UiSchema.TaggedEnum({
  ChangedSeats: { seats: Seats },
  UploadedFiles: {},
  ClearedCache: {}
})

export const Demo = Html.component({
  name: "ShowcaseUsage",
  model: Schema.Struct({ seats: Seats, usedGb: Schema.Number }),
  message: Message
}).make({
  init: () => ({ seats: 8, usedGb: 120 }),
  update: {
    // Clamped to the plan's limit, whatever the input asked for.
    ChangedSeats: ($, { seats }) =>
      $.evolve({
        seats: () => (seats === null ? null : Math.min(seats, MAX_SEATS))
      }),
    UploadedFiles: ($) =>
      $.evolve({ usedGb: (gb) => Math.min(gb + 25, PLAN_GB) }),
    ClearedCache: ($) => $.evolve({ usedGb: (gb) => Math.max(gb - 25, 0) })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Plan usage"),
        h.p.class("text-muted-foreground text-sm").children(
          `Your update keeps seats at ${MAX_SEATS} or fewer.`
        )
      ),
      Field(h)(
        NumberInput(h)
          .attr("min", "1")
          .pipe(
            NumberInput.value(
              model.seats,
              (seats) => Message.ChangedSeats({ seats })
            )
          )
          .children(
            FieldLabel(h)("Seats"),
            NumberInputGroup(h)(
              NumberInputDecrement(h)(
                h.button.attrs({
                  type: "button",
                  "aria-label": "Remove a seat"
                })
                  .children(Icon(h, MinusIcon))
              ),
              NumberInputControl(h)(h.input),
              NumberInputIncrement(h)(
                h.button.attrs({ type: "button", "aria-label": "Add a seat" })
                  .children(Icon(h, PlusIcon))
              )
            )
          ),
        FieldDescription(h)(`${model.seats ?? 0} of ${MAX_SEATS} seats in use.`)
      ),
      Meter(h).attr("value", String(model.usedGb)).attr("max", String(PLAN_GB))
        .children(
          MeterLabel(h)("Storage"),
          MeterValue(h),
          MeterTrack(h)(MeterIndicator(h))
        ),
      h.div.attr("data-slot", "row").children(
        h.button.attr("type", "button").on("click", Message.UploadedFiles())
          .children("Upload 25 GB"),
        h.button
          .attrs({ type: "button", "data-variant": "outline" })
          .on("click", Message.ClearedCache())
          .children("Clear cache")
      ),
      h.output.attr("data-slot", "output").children(
        `${model.usedGb} GB of ${PLAN_GB} GB used`
      )
    )
})
