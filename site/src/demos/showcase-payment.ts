import { Icon } from "#site/lib/icon"
import { CheckIcon, ChevronDownIcon } from "#site/lib/icons"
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
import { Field, FieldLabel } from "ui-effect-sdk/field"
import { Input } from "ui-effect-sdk/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue
} from "ui-effect-sdk/select"

export const entries = ["select", "input", "dialog", "field"]

const Currency = Schema.Literals(["GBP", "EUR", "USD"])

export const Message = UiSchema.TaggedEnum({
  ChoseCurrency: { currency: Currency },
  WroteReference: { reference: Schema.String },
  Reviewed: { open: Schema.Boolean },
  Paid: {}
})

export const Demo = Html.component({
  name: "ShowcasePayment",
  model: Schema.Struct({
    currency: Currency,
    reference: Schema.String,
    // One field, so a paid invoice can't also be in review.
    status: Schema.Literals(["editing", "reviewing", "paid"]),
    note: Schema.String
  }),
  message: Message
}).make({
  init: () => ({
    currency: "GBP" as const,
    reference: "",
    status: "editing" as const,
    note: "Try a reference over 8 characters."
  }),
  // Once paid, every change is refused.
  update: {
    ChoseCurrency: ($, { currency }) =>
      $.model.status === "paid"
        ? $.model
        : $.evolve({
          currency: () => currency,
          note: () => `Currency: ${currency}.`
        }),
    // Rewritten to upper case, then refused past 8 characters: "ß" becomes "SS".
    WroteReference: ($, { reference }) => {
      if ($.model.status === "paid") {
        return $.model
      }

      const upper = reference.toUpperCase()

      return upper.length > 8
        ? $.evolve({
          note: () => "Refused: a reference has 8 characters at most."
        })
        : $.evolve({
          reference: () => upper,
          note: () => `Reference: ${upper || "none"}.`
        })
    },
    Reviewed: ($, { open }) =>
      $.model.status === "paid"
        ? $.model
        : $.evolve({ status: () => (open ? "reviewing" : "editing") }),
    Paid: ($) =>
      $.evolve({
        status: () => "paid",
        note: () => "Paid, so update refuses any change."
      })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Pay an invoice"),
        h.p.class("text-muted-foreground text-sm").children(
          "The reference is upper-cased in update. Paying locks the invoice."
        )
      ),
      Field(h)(
        FieldLabel(h)("Currency"),
        Select(h)
          .prop("disabled", model.status === "paid")
          .pipe(
            Select.value(
              Currency,
              model.currency,
              (currency) => Message.ChoseCurrency({ currency })
            )
          )
          .children(
            SelectTrigger(h)(
              h.button.attr("type", "button").children(
                SelectValue(h),
                Icon(h, ChevronDownIcon)
              )
            ),
            SelectContent(h)(
              ...Currency.literals.map((currency) =>
                SelectItem(h).attr("value", currency).children(
                  currency,
                  SelectItemIndicator(h)(Icon(h, CheckIcon))
                )
              )
            )
          )
      ),
      Field(h)(
        FieldLabel(h)("Reference"),
        Input.text(h, {
          input: h.input.attr("placeholder", "INV-042")
            .prop("disabled", model.status === "paid"),
          value: model.reference,
          onChange: (reference) => Message.WroteReference({ reference })
        })
      ),
      Dialog(h)
        .pipe(
          Dialog.open(
            model.status === "reviewing",
            (open) => Message.Reviewed({ open })
          )
        )
        .children(
          DialogTrigger(h)(
            h.button.attrs({ type: "button" }).prop(
              "disabled",
              model.status === "paid"
            )
              .children(model.status === "paid" ? "Paid" : "Review payment")
          ),
          DialogBackdrop(h),
          DialogContent(h)(
            DialogTitle(h)("Confirm payment"),
            DialogDescription(h)(
              `Pay in ${model.currency}, reference ${
                model.reference === "" ? "none" : model.reference
              }.`
            ),
            h.div.attr("data-slot", "row").children(
              DialogClose(h)(
                h.button.attrs({ type: "button", "data-variant": "outline" })
                  .children("Cancel")
              ),
              h.button.attr("type", "button").on("click", Message.Paid())
                .children("Pay")
            )
          )
        ),
      h.p
        .class("text-muted-foreground text-sm")
        .attrs({ role: "status", "data-testid": "payment-note" })
        .children(model.note)
    )
})
