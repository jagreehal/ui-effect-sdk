// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/menu" and import "@ui-sdk/web/input"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { OpenInChat } from "@/registry/new-york/ui/open-in-chat"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const OpenInChatDemoMessage = UiSchema.TaggedEnum({
  TypedQuestion: { question: Schema.String }
})

export const OpenInChatDemo = Html.component({
  name: "OpenInChatDemo",
  model: Schema.Struct({ question: Schema.String }),
  message: OpenInChatDemoMessage
}).make({
  init: () => ({ question: "Why does bread go stale faster in the fridge?" }),
  update: {
    TypedQuestion: ($, { question }) => $.evolve({ question: () => question })
  },
  view: (h, model) => {
    const query = model.question.trim()

    return h.div.class("flex w-full max-w-sm flex-col items-start gap-3")
      .children(
        Label(h).attr("for", "open-in-chat-question").children("Question"),
        Input.text(h, {
          input: InputControl(h).attr("id", "open-in-chat-question"),
          value: model.question,
          onChange: (question) =>
            OpenInChatDemoMessage.TypedQuestion({ question })
        }).class("block w-full"),
        OpenInChat(h, { query, disabled: query === "" }),
        h.output.class("text-muted-foreground text-sm").children(
          query === ""
            ? "Write a question first: a blank one opens nothing."
            : "The question is typed in for you. You still press send."
        )
      )
  }
})
