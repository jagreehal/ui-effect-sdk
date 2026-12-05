import { Icon } from "#site/lib/icon"
import { CheckIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldDescription, FieldLabel } from "ui-effect-sdk/field"
import {
  Listbox,
  ListboxItem,
  ListboxItemIndicator
} from "ui-effect-sdk/listbox"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["listbox", "field"]

const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "reactions", label: "Reactions" },
  { value: "sign-ins", label: "New sign-ins" },
  { value: "billing", label: "Billing" }
] as const

const Topics = Schema.Array(Schema.String)

const Message = UiSchema.TaggedEnum({
  ChoseTopics: { topics: Topics, source: Schema.String }
})

export const Demo = Html.component({
  name: "ListboxDemo",
  model: Schema.Struct({ topics: Topics, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ topics: ["mentions"], source: "none yet" }),
  update: {
    ChoseTopics: ($, { topics, source }) =>
      $.evolve({ topics: () => topics, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("Email me about"),
        Listbox(h)
          .attr("multiple", "")
          .attr("activation", "automatic")
          .pipe(
            Listbox.value(
              Topics,
              model.topics,
              (topics, { source }) => Message.ChoseTopics({ topics, source })
            )
          )
          .children(
            ...topics.map((topic) =>
              ListboxItem(h).attr("value", topic.value).children(
                topic.label,
                ListboxItemIndicator(h)(Icon(h, CheckIcon))
              )
            )
          ),
        FieldDescription(h)(
          "Hold Shift to select a range, or Ctrl or ⌘ to add one."
        )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.topics.length === 0 ? "nothing" : model.topics.join(", ")
        }, last change from ${model.source}`
      )
    )
})
