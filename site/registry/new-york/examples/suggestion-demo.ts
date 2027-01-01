// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/input" and import "@ui-sdk/web/textarea"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import {
  PromptInput,
  PromptInputField,
  PromptInputSubmit,
  PromptInputText,
  PromptInputToolbar
} from "@/registry/new-york/ui/prompt-input"
import { Suggestion, Suggestions } from "@/registry/new-york/ui/suggestion"
import { Schema, Stream } from "effect"
import { Component, Subscription, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const openers = [
  "Plan a weekend in the hills",
  "Pack for rain",
  "Find a slow train",
  "Cook on one burner",
  "Keep two kids busy"
]

const followUps = ["Make it cheaper", "What if it rains?", "Start on Friday"]

// A script stands in for the model.
const reply =
  "Here's a start: take the early train, leave the bags at the station, and walk the short loop before lunch. The long one can wait for day two."
    .split(" ")

const SuggestionDemoMessage = UiSchema.TaggedEnum({
  TypedText: { text: Schema.String },
  SentText: { text: Schema.String },
  ClickedStop: {},
  ReceivedWord: {}
})

export const SuggestionDemo = Html.component({
  name: "SuggestionDemo",
  model: Schema.Struct({
    text: Schema.String,
    // The last message sent, or `null` before the first.
    sent: Schema.NullOr(Schema.String),
    words: Schema.Number,
    status: Schema.Literals(["ready", "streaming"])
  }),
  message: SuggestionDemoMessage
}).make({
  init: () => ({ text: "", sent: null, words: 0, status: "ready" }),
  update: {
    TypedText: ($, { text }) => $.evolve({ text: () => text }),
    // Refused: a blank message, or one sent over a reply.
    SentText: ($, { text }) =>
      text.trim() === "" || $.model.status === "streaming"
        ? $.model
        : $.set({
          // A suggestion leaves what was being typed alone.
          text: text === $.model.text ? "" : $.model.text,
          sent: text.trim(),
          words: 0,
          status: "streaming"
        }).run(HtmlCommand.focus(PromptInputText, () => Component.noop)),
    ClickedStop: ($) => $.evolve({ status: () => "ready" }),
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
          Stream.tick("60 millis").pipe(
            Stream.map(() => SuggestionDemoMessage.ReceivedWord())
          )
        )
      ]
      : [],
  view: (h, model) => {
    const streaming = model.status === "streaming"

    return h.div.class("flex w-full max-w-md flex-col gap-3").children(
      h.div
        .class("flex min-h-36 flex-col justify-end gap-3")
        .attrs({ role: "log", "aria-busy": streaming ? "true" : "false" })
        .children(
          model.sent === null
            ? h.p.class("text-muted-foreground m-auto text-sm").children(
              "Pick a suggestion, or write your own."
            )
            : [
              Bubble(h, { variant: "muted", align: "end" }).key("sent")
                .children(BubbleContent(h).children(model.sent)),
              h.p.key("reply").class("text-sm leading-relaxed").children(
                reply.slice(0, model.words).join(" ")
              )
            ]
        ),
      // The row waits while a reply streams, so a press can't cut into it.
      h.div.class("h-9").children(
        !streaming && Suggestions(h).children(
          (model.sent === null ? openers : followUps).map((text) =>
            Suggestion(h)
              .key(text)
              .on("click", SuggestionDemoMessage.SentText({ text }))
              .children(text)
          )
        )
      ),
      PromptInput(h).children(
        PromptInputField(h, {
          value: model.text,
          placeholder: "Ask about your trip",
          onChange: (text) => SuggestionDemoMessage.TypedText({ text }),
          onSend: SuggestionDemoMessage.SentText({ text: model.text })
        }),
        PromptInputToolbar(h).children(
          PromptInputSubmit(h, {
            class: "ms-auto",
            streaming,
            ready: model.text.trim() !== "",
            onSend: SuggestionDemoMessage.SentText({ text: model.text }),
            onStop: SuggestionDemoMessage.ClickedStop()
          })
        )
      )
    )
  }
})
