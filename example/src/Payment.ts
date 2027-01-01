import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from "ui-effect-sdk/dialog"
import { Input } from "ui-effect-sdk/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "ui-effect-sdk/select"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue
} from "ui-effect-sdk/slider"
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"

export const Currency = Schema.Literals(["GBP", "EUR", "USD"])

export type Currency = typeof Currency.Type

export const LIMIT = 5000

export const PaymentModel = Schema.Struct({
  currency: Currency,
  usdAllowed: Schema.Boolean,
  amount: Schema.Number,
  reference: Schema.String,
  // One field, so a paid payment can't also be in review.
  status: Schema.Literals(["editing", "reviewing", "paid"])
})

// Every message says who asked: "mouse", "keyboard", "agent", ...
export const PaymentMessage = UiSchema.TaggedEnum({
  ChoseCurrency: { currency: Currency, source: Schema.String },
  ToggledUsd: { allowed: Schema.Boolean, source: Schema.String },
  ChangedAmount: { amount: Schema.Number, source: Schema.String },
  ChangedReference: { reference: Schema.String, source: Schema.String },
  ToggledReview: { open: Schema.Boolean, source: Schema.String },
  Paid: {}
})

export const Payment = Html.component({
  name: "Payment",
  model: PaymentModel,
  message: PaymentMessage
}).make({
  init: () => ({
    currency: "GBP" as const,
    usdAllowed: false,
    amount: 1000,
    reference: "",
    status: "editing" as const
  }),
  // Once paid, every change is refused.
  update: {
    // Refused: USD needs the switch on.
    ChoseCurrency: ($, { currency }) =>
      $.model.status === "paid" ||
        (currency === "USD" && !$.model.usdAllowed)
        ? $.model
        : $.evolve({ currency: () => currency }),
    // Turning USD off moves a USD payment back to GBP.
    ToggledUsd: ($, { allowed }) =>
      $.model.status === "paid"
        ? $.model
        : $.evolve({
          usdAllowed: () => allowed,
          currency: (c) => (!allowed && c === "USD" ? "GBP" : c)
        }),
    // Clamped: the Model's value, not the requested one, is what shows.
    ChangedAmount: ($, { amount }) =>
      $.model.status === "paid"
        ? $.model
        : $.evolve({ amount: () => Math.min(amount, LIMIT) }),
    // Rewritten to upper case, then refused past 8 characters: "ß" becomes "SS".
    ChangedReference: ($, { reference }) => {
      const upper = reference.toUpperCase()

      return $.model.status === "paid" || upper.length > 8
        ? $.model
        : $.evolve({ reference: () => upper })
    },
    ToggledReview: ($, { open }) =>
      $.model.status === "paid"
        ? $.model
        : $.evolve({ status: () => (open ? "reviewing" : "editing") }),
    Paid: ($) => $.evolve({ status: () => "paid" })
  },
  view: (h, model) =>
    h.main.class("payment").children(
      h.h1("Payment"),
      Select(h)
        .prop("disabled", model.status === "paid")
        .pipe(
          Select.value(
            Currency,
            model.currency,
            (currency, { source }) =>
              PaymentMessage.ChoseCurrency({ currency, source })
          )
        )
        .children(
          SelectLabel(h)("Payment currency"),
          SelectTrigger(h)(
            h.button.attr("type", "button").children(SelectValue(h))
          ),
          SelectContent(h)(
            ...Currency.literals.map((c) =>
              SelectItem(h).attr("value", c).children(c)
            )
          )
        ),
      h.label.class("row").children(
        Switch(h)
          .attr("aria-label", "Allow USD")
          .prop("disabled", model.status === "paid")
          .pipe(
            Switch.checked(
              model.usdAllowed,
              (allowed, { source }) =>
                PaymentMessage.ToggledUsd({ allowed, source })
            )
          )
          .children(SwitchThumb(h)),
        "Allow USD"
      ),
      Slider(h)
        .attr("aria-label", "Amount")
        .prop("min", 0)
        .prop("max", 10_000)
        .prop("step", 100)
        .prop("disabled", model.status === "paid")
        // One thumb, so narrow ui-sdk's `number | number[]` to a number.
        .pipe(
          Slider.value.as(
            Schema.Number,
            model.amount,
            (amount, { source }) =>
              PaymentMessage.ChangedAmount({ amount, source })
          )
        )
        .children(
          SliderValue(h),
          SliderControl(h)(
            SliderTrack(h)(
              SliderIndicator(h),
              SliderThumb(h).attr("aria-label", "Amount")
            )
          )
        ),
      Input.text(h, {
        input: h.input.attr("aria-label", "Reference").attr(
          "placeholder",
          "Reference"
        ).prop("disabled", model.status === "paid"),
        value: model.reference,
        onChange: (reference, { source }) =>
          PaymentMessage.ChangedReference({ reference, source })
      }),
      Dialog(h)
        .pipe(
          Dialog.open(
            model.status === "reviewing",
            (open, { source }) => PaymentMessage.ToggledReview({ open, source })
          )
        )
        .children(
          DialogTrigger(h)(
            h.button.attr("type", "button").prop(
              "disabled",
              model.status === "paid"
            )
              .children("Review payment")
          ),
          DialogBackdrop(h),
          DialogContent(h)(
            DialogTitle(h)("Confirm payment"),
            DialogDescription(h)(
              `Pay ${model.amount} ${model.currency}, reference ${
                model.reference || "none"
              }.`
            ),
            h.div.class("row").children(
              DialogClose(h)(
                h.button.attr("type", "button").children("Cancel")
              ),
              h.button.attr("type", "button").on("click", PaymentMessage.Paid())
                .children("Pay")
            )
          )
        ),
      h.output.attr("data-testid", "model").children(JSON.stringify(model))
    )
})
