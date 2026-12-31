// Register the elements once, at your app's entry point: import "@ui-sdk/web/radio"
import {
  FieldCard,
  FieldContent,
  FieldTitle
} from "@/registry/new-york/ui/field"
import { Label } from "@/registry/new-york/ui/label"
import {
  RadioGroup,
  RadioGroupElement,
  RadioGroupItem
} from "@/registry/new-york/ui/radio-group"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const MEMBERS = 4

const plans = [
  { value: "solo", title: "Solo", seats: 1, hint: "Just you" },
  { value: "team", title: "Team", seats: 10, hint: "Up to 10 people" },
  { value: "studio", title: "Studio", seats: 50, hint: "Up to 50 people" }
]

const billings = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" }
]

const RadioGroupDemoMessage = UiSchema.TaggedEnum({
  ChosePlan: { value: Schema.NullOr(Schema.String) },
  ChoseBilling: { billing: Schema.NullOr(Schema.String) }
})

export const RadioGroupDemo = Html.component({
  name: "RadioGroupDemo",
  model: Schema.Struct({
    plan: Schema.String,
    billing: Schema.String,
    note: Schema.String
  }),
  message: RadioGroupDemoMessage
}).make({
  init: () => ({
    plan: "team",
    billing: "monthly",
    note: `Your workspace has ${MEMBERS} members.`
  }),
  update: {
    ChosePlan: ($, { value }) => {
      const plan = plans.find((plan) => plan.value === value)

      if (plan === undefined) {
        return $.model
      }

      // Refused: the members wouldn't fit.
      return plan.seats < MEMBERS
        ? $.evolve({
          note: () =>
            `${plan.title} holds ${plan.seats}, and you have ${MEMBERS} members.`
        })
        : $.evolve({
          plan: () => plan.value,
          note: () => `${plan.title} it is.`
        })
    },
    ChoseBilling: ($, { billing }) =>
      billing === null ? $.model : $.evolve({
        billing: () => billing,
        note: () => `Billed ${billing}.`
      })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xs flex-col gap-4").children(
      RadioGroup(h).attr("aria-label", "Plan").pipe(
        RadioGroupElement.value(
          model.plan,
          (value) => RadioGroupDemoMessage.ChosePlan({ value })
        )
      ).children(
        ...plans.map((plan) =>
          FieldCard(h).children(
            FieldContent(h).children(
              FieldTitle(h).children(plan.title),
              h.span.class("text-muted-foreground").children(plan.hint)
            ),
            RadioGroupItem(h).attr("value", plan.value)
          )
        )
      ),
      RadioGroup(h, { class: "flex gap-6" }).attr("aria-label", "Billing").pipe(
        RadioGroupElement.value(
          model.billing,
          (billing) => RadioGroupDemoMessage.ChoseBilling({ billing })
        )
      ).children(
        ...billings.map(({ label, value }) =>
          Label(h).children(RadioGroupItem(h).attr("value", value), label)
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
