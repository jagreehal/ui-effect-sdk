// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/input", import "@ui-sdk/web/textarea" and import "@ui-sdk/web/menu"
import { Icon } from "@/registry/new-york/lib/icon"
import { FileTextIcon, XIcon } from "@/registry/new-york/lib/icons"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle
} from "@/registry/new-york/ui/attachment"
import { ModelSelector } from "@/registry/new-york/ui/model-selector"
import {
  PromptInput,
  PromptInputAttach,
  PromptInputField,
  PromptInputFiles,
  PromptInputSubmit,
  PromptInputText,
  PromptInputToolbar
} from "@/registry/new-york/ui/prompt-input"
import { Schema, Stream } from "effect"
import { Component, Subscription, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlFiles } from "effect/ui/html"

const MAX_FILES = 3

const MAX_BYTES = 5_000_000

// A script stands in for the model.
const reply =
  "I read it through once. The second section says the same thing as the first, so I'd cut it, move the dates to the top, and end on the one decision you need from people."
    .split(" ")

const models = [{
  options: [
    { value: "Fjord 4", label: "Fjord 4" },
    { value: "Fjord 4 mini", label: "Fjord 4 mini" }
  ]
}]

const efforts = [{
  options: ["Low", "Medium", "High"].map((value) => ({ value, label: value }))
}]

// A `File` can't go in the Model, so messages carry only the facts.
const Facts = Schema.Struct({ name: Schema.String, size: Schema.Number })

const facts = (files: ReadonlyArray<File>) =>
  files.map(({ name, size }) => ({ name, size }))

const sizeOf = (bytes: number) =>
  bytes < 1_000_000
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${(bytes / 1_000_000).toFixed(1)} MB`

/** Why some files were left out, or `undefined` if none were. */
const refusal = (picked: number, small: number, added: number) => {
  if (small < picked) {
    return "A file over 5 MB was left out."
  }

  return added < small
    ? `A message takes ${MAX_FILES} files, so the rest were left out.`
    : undefined
}

const PromptInputDemoMessage = UiSchema.TaggedEnum({
  TypedText: { text: Schema.String },
  ClickedAttach: {},
  AddedFiles: { files: Schema.Array(Facts) },
  RemovedFile: { id: Schema.Number },
  ChoseModel: { model: Schema.String },
  ChoseEffort: { effort: Schema.String },
  SentPrompt: {},
  ClickedStop: {},
  ReceivedWord: {}
})

const onFiles = (files: ReadonlyArray<File>) =>
  PromptInputDemoMessage.AddedFiles({ files: facts(files) })

export const PromptInputDemo = Html.component({
  name: "PromptInputDemo",
  model: Schema.Struct({
    text: Schema.String,
    files: Schema.Array(
      Schema.Struct({ ...Facts.fields, id: Schema.Number })
    ),
    nextId: Schema.Number,
    model: Schema.String,
    effort: Schema.String,
    status: Schema.Literals(["ready", "streaming"]),
    words: Schema.Number,
    note: Schema.String
  }),
  message: PromptInputDemoMessage
}).make({
  init: () => ({
    text: "",
    files: [],
    nextId: 0,
    model: "Fjord 4",
    effort: "Medium",
    status: "ready",
    words: 0,
    note: `Up to ${MAX_FILES} files of 5 MB. Paste or drop them, or press +.`
  }),
  update: {
    TypedText: ($, { text }) => $.evolve({ text: () => text }),
    ClickedAttach: ($) =>
      $.run(HtmlFiles.pick(({ files }) => onFiles(files), { multiple: true })),
    AddedFiles: ($, { files }) => {
      const small = files.filter(({ size }) => size <= MAX_BYTES)
      const added = small.slice(0, MAX_FILES - $.model.files.length)

      // Refused: a file over 5 MB, and any past the third.
      const note = refusal(files.length, small.length, added.length)

      return $.evolve({
        files: (now) => [
          ...now,
          ...added.map((file, index) => ({
            ...file,
            id: $.model.nextId + index
          }))
        ],
        nextId: (id) => id + added.length,
        note: (now) => note ?? now
      })
    },
    RemovedFile: ($, { id }) =>
      $.evolve({ files: (files) => files.filter((file) => file.id !== id) })
        .run(HtmlCommand.focus(PromptInputText, () => Component.noop)),
    ChoseModel: ($, { model }) => $.evolve({ model: () => model }),
    ChoseEffort: ($, { effort }) => $.evolve({ effort: () => effort }),
    SentPrompt: ($) => {
      const { effort, files, model, status, text } = $.model

      if (status === "streaming") {
        return $.evolve({ note: () => "Stop the reply before you send again." })
      }

      // Refused: nothing to send.
      if (text.trim() === "" && files.length === 0) {
        return $.evolve({
          note: () => "Write something or attach a file first."
        })
      }

      return $.evolve({
        text: () => "",
        files: () => [],
        status: () => "streaming",
        words: () => 0,
        note: () =>
          `Sent to ${model}, ${effort.toLowerCase()} effort${
            files.length === 0
              ? "."
              : `, with ${files.length} file${files.length === 1 ? "" : "s"}.`
          }`
      })
    },
    ClickedStop: ($) =>
      $.evolve({
        status: () => "ready",
        note: () => `Stopped after ${$.model.words} words.`
      }),
    ReceivedWord: ($) =>
      $.evolve({
        words: (words) => words + 1,
        status: () => $.model.words + 1 >= reply.length ? "ready" : "streaming"
      })
  },
  subscriptions: ({ model }) =>
    model.status === "streaming"
      ? [
        Subscription.make(
          "words",
          Stream.tick("90 millis").pipe(
            Stream.map(() => PromptInputDemoMessage.ReceivedWord())
          )
        )
      ]
      : [],
  view: (h, model) =>
    h.div.class("flex w-full max-w-lg flex-col gap-3").children(
      h.p.class("flex min-h-20 items-end text-sm leading-relaxed").attr(
        "aria-busy",
        model.status === "streaming" ? "true" : "false"
      ).children(reply.slice(0, model.words).join(" ")),
      PromptInput(h, { onFiles }).children(
        model.files.length > 0 && PromptInputFiles(h).children(
          model.files.map((file) =>
            Attachment(h, { size: "sm", class: "w-48" })
              .key(String(file.id))
              .children(
                AttachmentMedia(h).children(Icon(h, FileTextIcon)),
                AttachmentContent(h).children(
                  AttachmentTitle(h).children(file.name),
                  AttachmentDescription(h).children(sizeOf(file.size))
                ),
                AttachmentActions(h).children(
                  AttachmentAction(h)
                    .attr("aria-label", `Remove ${file.name}`)
                    .on(
                      "click",
                      PromptInputDemoMessage.RemovedFile({ id: file.id })
                    )
                    .children(Icon(h, XIcon))
                )
              )
          )
        ),
        PromptInputField(h, {
          value: model.text,
          placeholder: "Ask for a review of your draft",
          onChange: (text) => PromptInputDemoMessage.TypedText({ text }),
          onSend: PromptInputDemoMessage.SentPrompt(),
          onFiles
        }),
        PromptInputToolbar(h).children(
          PromptInputAttach(h).on(
            "click",
            PromptInputDemoMessage.ClickedAttach()
          ),
          h.div.class("ms-auto flex min-w-0 items-center gap-2").children(
            ModelSelector(h, {
              key: "model",
              props: { label: "Model", value: model.model, groups: models },
              onEmit: {
                Chose: ({ value }) =>
                  PromptInputDemoMessage.ChoseModel({ model: value })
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
                  PromptInputDemoMessage.ChoseEffort({ effort: value })
              }
            }),
            PromptInputSubmit(h, {
              streaming: model.status === "streaming",
              ready: model.text.trim() !== "" || model.files.length > 0,
              onSend: PromptInputDemoMessage.SentPrompt(),
              onStop: PromptInputDemoMessage.ClickedStop()
            })
          )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
