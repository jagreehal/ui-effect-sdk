// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Button } from "@/registry/new-york/ui/button"
import { Reasoning } from "@/registry/new-york/ui/reasoning"
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// A script stands in for the model.
const thoughts =
  "The leaves are yellow from the bottom up, and the soil is wet two inches down. That points at the roots, not at the light.\n\nToo little nitrogen also starts at the bottom, but it wouldn't leave the pot heavy a week after watering. So: too much water."
    .split(/(?<=\s)/)

const answer =
  "It's getting too much water. Let the soil dry until the pot feels light, then water once and tip out the saucer. The yellow leaves won't recover, but the new ones will come in green."
    .split(" ")

const total = thoughts.length + answer.length

const TICK = 60

/** The thinking so far, and how long it took once it's over. */
const reasoningOf = (words: number, thinking: boolean) => {
  const text = thoughts.slice(0, words).join("")
  const seconds = Math.ceil(Math.min(words, thoughts.length) * TICK / 1000)

  return thinking
    ? { status: "thinking" as const, text }
    : { status: "done" as const, text, duration: `for ${seconds}s` }
}

const ReasoningDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ClickedStop: {},
  ReceivedWord: {}
})

export const ReasoningDemo = Html.component({
  name: "ReasoningDemo",
  model: Schema.Struct({
    // Counts the replies, so each gets a line of its own.
    run: Schema.Number,
    words: Schema.Number,
    status: Schema.Literals(["streaming", "done"])
  }),
  message: ReasoningDemoMessage
}).make({
  init: () => ({ run: 0, words: total, status: "done" }),
  update: {
    ClickedReplay: ($) =>
      $.set({ run: $.model.run + 1, words: 0, status: "streaming" }),
    ClickedStop: ($) => $.evolve({ status: () => "done" }),
    ReceivedWord: ($) =>
      $.evolve({
        words: (words) => words + 1,
        status: () => $.model.words + 1 >= total ? "done" : "streaming"
      })
  },
  subscriptions: ({ model }) =>
    model.status === "streaming"
      ? [
        Subscription.make(
          "words",
          Stream.tick(TICK).pipe(
            Stream.map(() => ReasoningDemoMessage.ReceivedWord())
          )
        )
      ]
      : [],
  view: (h, model) => {
    const streaming = model.status === "streaming"
    const thinking = streaming && model.words <= thoughts.length

    return h.div.class("flex min-h-88 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        Bubble(h, { variant: "muted", align: "end" }).children(
          BubbleContent(h).children("Why is my basil turning yellow?")
        ),
        Reasoning(h, {
          key: String(model.run),
          props: reasoningOf(model.words, thinking)
        }),
        h.p.class("leading-relaxed").attr(
          "aria-busy",
          streaming ? "true" : "false"
        ).children(
          answer.slice(0, Math.max(0, model.words - thoughts.length)).join(" ")
        ),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto w-fit min-w-16"
        })
          .on(
            "click",
            streaming
              ? ReasoningDemoMessage.ClickedStop()
              : ReasoningDemoMessage.ClickedReplay()
          )
          .children(streaming ? "Stop" : "Replay")
      )
  }
})
