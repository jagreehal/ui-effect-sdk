import { Icon } from "#site/lib/icon"
import { CheckIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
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

export const entries = ["stepper"]

const steps = [
  {
    value: "address",
    title: "Address",
    description: "Where it ships",
    content: "Enter the shipping address."
  },
  {
    value: "shipping",
    title: "Shipping",
    description: "How fast it comes",
    content: "Choose standard or express delivery."
  },
  {
    value: "payment",
    title: "Payment",
    description: "How you pay",
    content: "Add a card or pay on delivery."
  }
]

const Message = UiSchema.TaggedEnum({
  ChoseStep: { step: Schema.NullOr(Schema.String), source: Schema.String }
})

export const Demo = Html.component({
  name: "StepperDemo",
  model: Schema.Struct({
    step: Schema.NullOr(Schema.String),
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ step: "address", source: "none yet" }),
  update: {
    ChoseStep: ($, { step, source }) =>
      $.evolve({ step: () => step, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Stepper(h)
        .attr("aria-label", "Checkout")
        .pipe(
          Stepper.value(
            model.step,
            (step, { source }) => Message.ChoseStep({ step, source })
          )
        )
        .children(
          StepperList(h).children(
            ...steps.map((step, index) =>
              StepperItem(h).attr("value", step.value).children(
                StepperTrigger(h)(
                  h.button.attr("type", "button").children(
                    StepperIndicator(h).children(
                      h.span.children(String(index + 1)),
                      Icon(h, CheckIcon)
                    )
                  )
                ),
                StepperTitle(h)(step.title),
                StepperDescription(h)(step.description),
                ...(index < steps.length - 1 ? [StepperSeparator(h)] : [])
              )
            )
          ),
          ...steps.map((step) =>
            StepperPanel(h).attr("value", step.value).children(step.content)
          ),
          h.div.attr("data-slot", "row").children(
            StepperPrevious(h)(
              h.button.attr("type", "button").children("Back")
            ),
            StepperNext(h)(
              h.button.attrs({ type: "button", "data-variant": "solid" })
                .children("Next")
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.step ?? "none"}, last change from ${model.source}`
      )
    )
})
