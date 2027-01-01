import { Icon } from "@/registry/new-york/lib/icon"
import { RotateCwIcon } from "@/registry/new-york/lib/icons"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Button } from "@/registry/new-york/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/registry/new-york/ui/card"
import { Message, MessageContent } from "@/registry/new-york/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerRoot,
  MessageScrollerViewport
} from "@/registry/new-york/ui/message-scroller"
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// A script stands in for the model.
const script = [
  {
    ask: "How do I keep a sourdough starter alive?",
    reply:
      "Feed it equal weights of flour and water, and throw away most of it first.\n\nOn the counter it eats once a day. In the fridge once a week is plenty, because the cold slows it down."
  },
  {
    ask: "I forgot it for a month. Is it dead?",
    reply:
      "Probably not. A layer of grey liquid on top is only alcohol, and it means the starter is hungry.\n\nPour the liquid off, keep a spoonful from the bottom, and feed that twice a day. Bubbles by day three mean it's back.\n\nThrow it out if you see pink or orange streaks, or anything fuzzy. Those are molds and bacteria you can't feed away, and no amount of baking makes them a good idea."
  },
  {
    ask: "How do I know it's ready to bake with?",
    reply:
      "Watch the jar, not the clock. Put a rubber band at the starter's level right after you feed it.\n\nWhen it has doubled and the top is still domed, it's at its strongest. In a warm kitchen that takes four to six hours. In a cold one it can take twelve.\n\nThen drop a spoonful in water. If it floats, it holds enough gas to lift a loaf. If it sinks, give it another hour and try again.\n\nOnce the dome falls in, it's past its best. It still works, but the bread will be flatter and more sour."
  }
] as const

const wordsOf = (index: number) => (script[index]?.reply ?? "").split(/(?<=\s)/)

const MessageScrollerDemoMessage = UiSchema.TaggedEnum({
  ClickedAsk: {},
  ClickedStop: {},
  ClickedReset: {},
  ReceivedWord: {}
})

const start = {
  replies: [wordsOf(0).length],
  status: "ready",
  note: "Ask, then scroll up while the reply is still coming."
} as const

export const MessageScrollerDemo = Html.component({
  name: "MessageScrollerDemo",
  model: Schema.Struct({
    // How many words of each reply have arrived.
    replies: Schema.Array(Schema.Number),
    status: Schema.Literals(["ready", "streaming"]),
    note: Schema.String
  }),
  message: MessageScrollerDemoMessage
}).make({
  init: () => start,
  update: {
    ClickedAsk: ($) =>
      // Refused: there are no more questions in the script.
      $.model.replies.length === script.length
        ? $.evolve({ note: () => "That was the last question. Start again." })
        : $.evolve({
          replies: (replies) => [...replies, 0],
          status: () => "streaming",
          note: () => "The view follows while you're at the end."
        }),
    ClickedStop: ($) =>
      $.evolve({ status: () => "ready", note: () => "Stopped." }),
    ClickedReset: () => start,
    ReceivedWord: ($) => {
      const last = $.model.replies.length - 1
      const words = ($.model.replies[last] ?? 0) + 1
      const done = words >= wordsOf(last).length

      return $.evolve({
        replies: (replies) =>
          replies.map((count, index) => index === last ? words : count),
        status: () => done ? "ready" : "streaming",
        note: (note) => done ? "The reply is complete." : note
      })
    }
  },
  subscriptions: ({ model }) =>
    model.status === "streaming"
      ? [
        Subscription.make(
          "words",
          Stream.tick("50 millis").pipe(
            Stream.map(() => MessageScrollerDemoMessage.ReceivedWord())
          )
        )
      ]
      : [],
  view: (h, model) => {
    const streaming = model.status === "streaming"

    return Card(h, { class: "h-112 w-full max-w-sm gap-0 pb-0" }).children(
      CardHeader(h, { class: "border-b" }).children(
        CardTitle(h).children("Baking help"),
        CardDescription(h).children("Three questions about a starter"),
        CardAction(h).children(
          Button(h, { variant: "outline", size: "icon" })
            .attr("aria-label", "Start again")
            .on("click", MessageScrollerDemoMessage.ClickedReset())
            .children(Icon(h, RotateCwIcon))
        )
      ),
      h.div.class("min-h-0 flex-1").children(
        MessageScroller(h, {
          props: { sent: model.replies.length },
          view: (scroller) =>
            MessageScrollerRoot(h).children(
              MessageScrollerViewport(h, scroller).children(
                MessageScrollerContent(h, { busy: streaming }).children(
                  model.replies.map((words, index) =>
                    h.div.key(String(index)).class("flex flex-col gap-4")
                      .children(
                        Message(h, { align: "end" }).children(
                          MessageContent(h).children(
                            Bubble(h, { variant: "muted" }).children(
                              BubbleContent(h).children(
                                script[index]?.ask ?? ""
                              )
                            )
                          )
                        ),
                        h.p.class("text-sm leading-relaxed whitespace-pre-line")
                          .children(
                            wordsOf(index).slice(0, words).join("")
                          )
                      )
                  )
                )
              ),
              MessageScrollerButton(h, scroller)
            )
        })
      ),
      CardFooter(h, { class: "justify-between gap-3" }).children(
        h.output.class("text-muted-foreground text-sm").children(model.note),
        Button(h, { class: "min-w-16" })
          .on(
            "click",
            streaming
              ? MessageScrollerDemoMessage.ClickedStop()
              : MessageScrollerDemoMessage.ClickedAsk()
          )
          .children(streaming ? "Stop" : "Ask")
      )
    )
  }
})
