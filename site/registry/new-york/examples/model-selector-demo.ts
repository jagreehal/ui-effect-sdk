// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/menu", import "@ui-sdk/web/input" and import "@ui-sdk/web/textarea"
import { ModelSelector } from "@/registry/new-york/ui/model-selector"
import {
  PromptInput,
  PromptInputField,
  PromptInputSubmit,
  PromptInputToolbar
} from "@/registry/new-york/ui/prompt-input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const models = [
  {
    label: "Northlight",
    options: [
      { value: "fjord-4", label: "Fjord 4" },
      { value: "fjord-4-mini", label: "Fjord 4 mini" }
    ]
  },
  {
    label: "Juniper Labs",
    options: [
      { value: "juniper-pro", label: "Juniper Pro" },
      { value: "juniper-lite", label: "Juniper Lite" }
    ]
  }
]

const efforts = [{
  options: [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" }
  ]
}]

const nameOf = (id: string) =>
  models.flatMap(({ options }) => options).find(({ value }) => value === id)
    ?.label ?? id

const isSmall = (id: string) => id === "fjord-4-mini" || id === "juniper-lite"

const ModelSelectorDemoMessage = UiSchema.TaggedEnum({
  ChoseModel: { model: Schema.String },
  ChoseEffort: { effort: Schema.String },
  TypedText: { text: Schema.String },
  SentText: {}
})

export const ModelSelectorDemo = Html.component({
  name: "ModelSelectorDemo",
  model: Schema.Struct({
    model: Schema.String,
    effort: Schema.String,
    text: Schema.String,
    note: Schema.String
  }),
  message: ModelSelectorDemoMessage
}).make({
  init: () => ({
    model: "fjord-4",
    effort: "medium",
    text: "",
    note: "The choices go with the next message."
  }),
  update: {
    // High effort doesn't fit a small model, so it drops to medium with it.
    ChoseModel: ($, { model }) => {
      const lowered = isSmall(model) && $.model.effort === "high"

      return $.evolve({
        model: () => model,
        effort: (effort) => lowered ? "medium" : effort,
        note: () =>
          lowered
            ? `${nameOf(model)} stops at medium effort, so it was lowered.`
            : `Next message goes to ${nameOf(model)}.`
      })
    },
    // Refused: high effort on a small model.
    ChoseEffort: ($, { effort }) =>
      effort === "high" && isSmall($.model.model)
        ? $.evolve({
          note: () =>
            `${
              nameOf($.model.model)
            } stops at medium effort. Pick a larger model for high.`
        })
        : $.evolve({
          effort: () => effort,
          note: () => `Next message uses ${effort} effort.`
        }),
    TypedText: ($, { text }) => $.evolve({ text: () => text }),
    SentText: ($) =>
      $.model.text.trim() === ""
        ? $.evolve({ note: () => "Write a message first." })
        : $.evolve({
          text: () => "",
          note: () =>
            `Sent to ${nameOf($.model.model)}, ${$.model.effort} effort.`
        })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md flex-col gap-3").children(
      PromptInput(h).children(
        PromptInputField(h, {
          value: model.text,
          placeholder: "Ask anything",
          onChange: (text) => ModelSelectorDemoMessage.TypedText({ text }),
          onSend: ModelSelectorDemoMessage.SentText()
        }),
        PromptInputToolbar(h, { class: "justify-end" }).children(
          ModelSelector(h, {
            key: "model",
            props: { label: "Model", value: model.model, groups: models },
            onEmit: {
              Chose: ({ value }) =>
                ModelSelectorDemoMessage.ChoseModel({ model: value })
            }
          }),
          ModelSelector(h, {
            key: "effort",
            props: {
              label: "Effort",
              prefix: "Effort",
              value: model.effort,
              groups: efforts
            },
            onEmit: {
              Chose: ({ value }) =>
                ModelSelectorDemoMessage.ChoseEffort({ effort: value })
            }
          }),
          PromptInputSubmit(h, {
            streaming: false,
            ready: model.text.trim() !== "",
            onSend: ModelSelectorDemoMessage.SentText(),
            onStop: ModelSelectorDemoMessage.SentText()
          })
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
