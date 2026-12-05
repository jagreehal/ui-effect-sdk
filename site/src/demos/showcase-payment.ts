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

const Message = UiSchema.TaggedEnum({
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
    reviewing: Schema.Boolean,
    paid: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => ({
    currency: "GBP" as const,
    reference: "",
    reviewing: false,
    paid: false
  }),
  update: {
    ChoseCurrency: ($, { currency }) => $.evolve({ currency: () => currency }),
    // Rewritten to upper case, and refused past 8 characters.
    WroteReference: ($, { reference }) =>
      reference.length > 8
        ? $.model
        : $.evolve({ reference: () => reference.toUpperCase() }),
    Reviewed: ($, { open }) => $.evolve({ reviewing: () => open }),
    Paid: ($) => $.evolve({ paid: () => true, reviewing: () => false })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Pay an invoice"),
        h.p.class("text-muted-foreground text-sm").children(
          "The reference is upper-cased in update."
        )
      ),
      Field(h)(
        FieldLabel(h)("Currency"),
        Select(h)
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
          input: h.input.attr("placeholder", "INV-042"),
          value: model.reference,
          onChange: (reference) => Message.WroteReference({ reference })
        })
      ),
      Dialog(h)
        .pipe(
          Dialog.open(model.reviewing, (open) => Message.Reviewed({ open }))
        )
        .children(
          DialogTrigger(h)(
            h.button.attrs({ type: "button" }).prop("disabled", model.paid)
              .children(model.paid ? "Paid" : "Review payment")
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
        )
    )
})
