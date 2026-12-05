import { Icon } from "#site/lib/icon"
import { ChevronDownIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger
} from "ui-effect-sdk/accordion"

export const entries = ["accordion"]

const items = [
  {
    value: "shipping",
    label: "What are your shipping options?",
    content:
      "Standard (5 to 7 days), express (2 to 3 days) and overnight. Orders over $50 ship free."
  },
  {
    value: "returns",
    label: "What is your return policy?",
    content: "Return any unused item in its original packaging within 30 days."
  },
  {
    value: "support",
    label: "How can I reach support?",
    content:
      "Write to us by email or chat. We answer within 24 hours on business days."
  }
]

const Message = UiSchema.TaggedEnum({
  OpenedSections: { open: Schema.Array(Schema.String), source: Schema.String }
})

export const Demo = Html.component({
  name: "AccordionDemo",
  model: Schema.Struct({
    open: Schema.Array(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: ["shipping"], source: "none yet" }),
  update: {
    OpenedSections: ($, { open, source }) =>
      $.evolve({ open: () => open, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Accordion(h)
        .pipe(
          Accordion.value(
            model.open,
            (open, { source }) => Message.OpenedSections({ open, source })
          )
        )
        .children(
          ...items.map((item) =>
            AccordionItem(h).attr("value", item.value).children(
              AccordionHeader(h)(
                h.h3(
                  AccordionTrigger(h)(
                    h.button.attr("type", "button").children(
                      item.label,
                      Icon(h, ChevronDownIcon)
                    )
                  )
                )
              ),
              AccordionPanel(h)(h.p(item.content))
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: open [${
          model.open.join(", ")
        }], last change from ${model.source}`
      )
    )
})
