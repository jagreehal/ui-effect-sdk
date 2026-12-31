// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/textarea"
import { Button } from "@/registry/new-york/ui/button"
import { SpeechInput } from "@/registry/new-york/ui/speech-input"
import { Textarea, TextareaControl } from "@/registry/new-york/ui/textarea"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 120

const SpeechInputDemoMessage = UiSchema.TaggedEnum({
  TypedDraft: { draft: Schema.String },
  HeardPhrase: { text: Schema.String },
  FailedToListen: { reason: Schema.String },
  ClickedClear: {}
})

export const SpeechInputDemo = Html.component({
  name: "SpeechInputDemo",
  model: Schema.Struct({ draft: Schema.String, note: Schema.String }),
  message: SpeechInputDemoMessage
}).make({
  init: () => ({
    draft: "",
    note: "Press the microphone and say something, or type it."
  }),
  update: {
    TypedDraft: ($, { draft }) => $.evolve({ draft: () => draft }),
    HeardPhrase: ($, { text }) => {
      const draft = `${$.model.draft} ${text}`.trim()

      // Refused: half a phrase would read as a mistake, so it's all or nothing.
      return draft.length > LIMIT
        ? $.evolve({
          note: () =>
            `"${text}" wasn't added. A message takes ${LIMIT} characters.`
        })
        : $.evolve({ draft: () => draft, note: () => `Heard "${text}".` })
    },
    FailedToListen: ($, { reason }) => $.evolve({ note: () => reason }),
    ClickedClear: ($) => $.evolve({ draft: () => "", note: () => "Cleared." })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-3").children(
      Textarea.text(h, {
        input: TextareaControl(h, { class: "w-full" }).attrs({
          "aria-label": "Message",
          placeholder: "Your message",
          maxlength: String(LIMIT)
        }),
        value: model.draft,
        onChange: (draft) => SpeechInputDemoMessage.TypedDraft({ draft })
      }),
      h.div.class("flex items-center justify-between gap-2").children(
        SpeechInput(h, {
          props: { lang: "en-GB" },
          onEmit: {
            Heard: ({ text }) => SpeechInputDemoMessage.HeardPhrase({ text }),
            Failed: ({ reason }) =>
              SpeechInputDemoMessage.FailedToListen({ reason })
          }
        }),
        Button(h, { variant: "ghost", size: "sm" })
          .disabled(model.draft === "")
          .on("click", SpeechInputDemoMessage.ClickedClear())
          .children("Clear")
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
