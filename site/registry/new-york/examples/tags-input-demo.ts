import { TagsInput } from "@/registry/new-york/ui/tags-input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TagsInputDemoMessage = UiSchema.TaggedEnum({
  ChangedLabels: { labels: Schema.Array(Schema.String) }
})

export const TagsInputDemo = Html.component({
  name: "TagsInputDemo",
  model: Schema.Struct({
    labels: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: TagsInputDemoMessage
}).make({
  init: () => ({
    labels: ["recipe", "bread", "slow"],
    note: "Every post keeps its recipe label."
  }),
  update: {
    // Refused: the feed finds posts by this label. Labels are kept lowercase.
    ChangedLabels: ($, { labels }) =>
      labels.includes("recipe")
        ? $.evolve({
          labels: () => labels.map((label) => label.toLowerCase()),
          note: () => `${labels.length} of 5 labels.`
        })
        : $.evolve({
          note: () => "The recipe label stays, so nothing was removed."
        })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-2").children(
      h.p.class("text-sm font-medium").children("Labels"),
      TagsInput(h, {
        key: "labels",
        props: {
          value: model.labels,
          label: "Labels",
          placeholder: "Add a label",
          max: 5
        },
        onEmit: {
          Changed: ({ value }) =>
            TagsInputDemoMessage.ChangedLabels({ labels: value })
        }
      }),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
