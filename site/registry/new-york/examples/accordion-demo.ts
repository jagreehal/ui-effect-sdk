// Register the elements once, at your app's entry point: import "@ui-sdk/web/accordion"
import {
  Accordion,
  AccordionContent,
  AccordionElement,
  AccordionItem,
  AccordionTrigger
} from "@/registry/new-york/ui/accordion"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const AccordionDemoMessage = UiSchema.TaggedEnum({
  ToggledSection: { open: Schema.Array(Schema.String) }
})

const sections = [
  {
    value: "weather",
    title: "What if the weather turns?",
    text:
      "We call you the evening before. Move the trip to another day, or take your money back."
  },
  {
    value: "bring",
    title: "What should I bring?",
    text:
      "Shoes with a soft sole, a windproof layer and lunch. Life jackets are on board in every size."
  },
  {
    value: "dogs",
    title: "Can my dog come along?",
    text:
      "Yes, on the morning trips. Tell us when you book, as we take two at most."
  }
]

export const AccordionDemo = Html.component({
  name: "AccordionDemo",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: AccordionDemoMessage
}).make({
  init: () => ({ open: ["weather"] }),
  update: {
    ToggledSection: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) =>
    // As tall as it gets, so the page below stays put.
    h.div.class("min-h-56 w-full max-w-sm").children(
      Accordion(h).pipe(
        AccordionElement.value(
          model.open,
          (open) => AccordionDemoMessage.ToggledSection({ open })
        )
      ).children(
        sections.map(({ text, title, value }) =>
          AccordionItem(h).key(value).attr("value", value).children(
            AccordionTrigger(h, title),
            AccordionContent(
              h,
              h.p.class("text-muted-foreground").children(text)
            )
          )
        )
      )
    )
})
