// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/input", import "@ui-sdk/web/textarea" and import "@ui-sdk/web/collapsible"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  MessageCircleDashedIcon,
  RotateCwIcon
} from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import { Chat } from "@/registry/new-york/ui/chat"
import { Suggestion, Suggestions } from "@/registry/new-york/ui/suggestion"
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// A script stands in for the model: it answers in this order, whatever you ask.
const script = [
  {
    reasoning:
      "They want totals per customer. The rows have a name and an amount, so one pass with a Map is enough. Sorting comes after.",
    text:
      "Group the rows in a `Map`, then sort its entries:\n\n```ts\nconst totals = new Map()\n\nfor (const { customer, amount } of orders) {\n  totals.set(customer, (totals.get(customer) ?? 0) + amount)\n}\n```\n\nTwo things to watch:\n\n- Amounts in **cents** add up exactly. Amounts in euros don't.\n- A `Map` keeps the order customers first appear in."
  },
  {
    reasoning: "A short follow-up. One line and the reason will do.",
    text:
      "Sort the entries by the second value, largest first:\n\n```ts\nconst top = [...totals].toSorted((a, b) => b[1] - a[1])\n```\n\n`toSorted` returns a new array, so nothing else that reads `totals` changes."
  }
]

const starters = ["Add up orders by customer", "Explain Map to me"]

const wordsOf = (text: string) => text.split(/(?<=\s)/)

const lengths = script.map(({ reasoning, text }) =>
  wordsOf(reasoning).length + wordsOf(text).length
)

const ChatDemoMessage = UiSchema.TaggedEnum({
  SentPrompt: { text: Schema.String },
  StoppedReply: {},
  ClickedNewThread: {},
  ReceivedWord: {}
})

const Exchange = Schema.Struct({
  prompt: Schema.String,
  words: Schema.Number,
  status: Schema.Literals(["streaming", "stopped", "done"])
})

const turnsOf = (
  { prompt, status, words }: typeof Exchange.Type,
  index: number
) => {
  const { reasoning, text } = script[index % script.length] ??
    { reasoning: "", text: "" }

  const thoughts = wordsOf(reasoning)

  const said = wordsOf(text).slice(0, Math.max(0, words - thoughts.length))
    .join("")

  const reply = {
    id: `agent-${index}`,
    from: "agent" as const,
    reasoning: thoughts.slice(0, words).join(""),
    text: said
  }

  return [
    { id: `you-${index}`, from: "user" as const, text: prompt },
    status === "stopped"
      ? { ...reply, note: "You stopped this reply." }
      : reply
  ]
}

export const ChatDemo = Html.component({
  name: "ChatDemo",
  model: Schema.Struct({
    // Counts the threads, so a new one starts with an empty field.
    thread: Schema.Number,
    exchanges: Schema.Array(Exchange)
  }),
  message: ChatDemoMessage
}).make({
  init: () => ({ thread: 0, exchanges: [] }),
  update: {
    SentPrompt: ($, { text }) =>
      $.evolve({
        exchanges: (all) => [
          ...all,
          { prompt: text, words: 0, status: "streaming" as const }
        ]
      }),
    StoppedReply: ($) =>
      $.evolve({
        exchanges: (all) =>
          all.map((exchange) =>
            exchange.status === "streaming"
              ? { ...exchange, status: "stopped" as const }
              : exchange
          )
      }),
    ClickedNewThread: ($) =>
      $.set({ thread: $.model.thread + 1, exchanges: [] }),
    ReceivedWord: ($) =>
      $.evolve({
        exchanges: (all) =>
          all.map((exchange, index) => {
            if (exchange.status !== "streaming") {
              return exchange
            }

            const words = exchange.words + 1
            const total = lengths[index % lengths.length] ?? 0

            return {
              ...exchange,
              words,
              status: words >= total ? "done" as const : "streaming" as const
            }
          })
      })
  },
  subscriptions: ({ model }) =>
    model.exchanges.at(-1)?.status === "streaming"
      ? [
        Subscription.make(
          "words",
          Stream.tick("50 millis").pipe(
            Stream.map(() => ChatDemoMessage.ReceivedWord())
          )
        )
      ]
      : [],
  view: (h, model) =>
    h.div.class("flex h-128 w-full max-w-lg flex-col gap-3").children(
      h.div.class("flex items-center justify-between gap-3").children(
        h.div.children(
          h.p.class("text-sm font-medium").children("Code helper"),
          h.p.class("text-muted-foreground text-sm").children(
            "Its replies are scripted."
          )
        ),
        Button(h, { variant: "outline", size: "icon" })
          .attr("aria-label", "New thread")
          .on("click", ChatDemoMessage.ClickedNewThread())
          .children(Icon(h, RotateCwIcon))
      ),
      h.div.class("min-h-0 flex-1").children(
        Chat(h, {
          key: String(model.thread),
          props: {
            turns: model.exchanges.flatMap(turnsOf),
            status: model.exchanges.at(-1)?.status === "streaming"
              ? "streaming"
              : "ready",
            placeholder: "Ask about your code"
          },
          slots: {
            empty: h.div.class("flex flex-col items-center gap-3 text-center")
              .children(
                h.span.class(
                  "bg-muted grid size-9 place-items-center rounded-lg [&_svg]:size-4"
                ).children(Icon(h, MessageCircleDashedIcon)),
                h.p.class("text-sm font-medium").children(
                  "What are you working on?"
                ),
                Suggestions(h, { wrap: true, class: "justify-center" })
                  .children(
                    starters.map((text) =>
                      Suggestion(h)
                        .key(text)
                        .on("click", ChatDemoMessage.SentPrompt({ text }))
                        .children(text)
                    )
                  )
              )
          },
          onEmit: {
            Sent: ({ text }) => ChatDemoMessage.SentPrompt({ text }),
            Stopped: () => ChatDemoMessage.StoppedReply()
          }
        })
      )
    )
})
