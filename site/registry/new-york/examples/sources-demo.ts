// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Button } from "@/registry/new-york/ui/button"
import { Sources } from "@/registry/new-york/ui/sources"
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// A script stands in for the model.
const reply =
  "Put the bulbs in before the ground freezes, about three times as deep as they are tall, with the point up. In a mild winter, chill them in the fridge for ten weeks first."
    .split(" ")

// The first page is cited twice, and the last one has no title.
const sources = [
  {
    title: "Planting depth for spring bulbs",
    url: "https://garden.example.com/bulbs/depth"
  },
  {
    title: "Chilling tulips in a mild climate",
    url: "https://almanac.example.org/tulips"
  },
  {
    title: "Planting depth for spring bulbs",
    url: "https://garden.example.com/bulbs/depth"
  },
  { url: "https://frost-dates.example.net/" }
]

const SourcesDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ClickedStop: {},
  ReceivedWord: {}
})

export const SourcesDemo = Html.component({
  name: "SourcesDemo",
  model: Schema.Struct({
    words: Schema.Number,
    status: Schema.Literals(["streaming", "stopped", "done"])
  }),
  message: SourcesDemoMessage
}).make({
  init: () => ({ words: reply.length, status: "done" }),
  update: {
    ClickedReplay: ($) => $.set({ words: 0, status: "streaming" }),
    ClickedStop: ($) => $.evolve({ status: () => "stopped" }),
    ReceivedWord: ($) =>
      $.evolve({
        words: (words) => words + 1,
        status: () => $.model.words + 1 >= reply.length ? "done" : "streaming"
      })
  },
  subscriptions: ({ model }) =>
    model.status === "streaming"
      ? [
        Subscription.make(
          "words",
          Stream.tick("60 millis").pipe(
            Stream.map(() => SourcesDemoMessage.ReceivedWord())
          )
        )
      ]
      : [],
  view: (h, model) => {
    const streaming = model.status === "streaming"

    return h.div.class("flex min-h-72 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        Bubble(h, { variant: "muted", align: "end" }).children(
          BubbleContent(h).children("When do I plant tulips?")
        ),
        h.p.class("leading-relaxed").attr(
          "aria-busy",
          streaming ? "true" : "false"
        ).children(reply.slice(0, model.words).join(" ")),
        // After the last word, so the line never moves the text above it.
        model.status === "done" && Sources(h, { sources }),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto w-fit min-w-16"
        })
          .on(
            "click",
            streaming
              ? SourcesDemoMessage.ClickedStop()
              : SourcesDemoMessage.ClickedReplay()
          )
          .children(streaming ? "Stop" : "Replay")
      )
  }
})
