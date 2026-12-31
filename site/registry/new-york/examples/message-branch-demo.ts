import { Icon } from "@/registry/new-york/lib/icon"
import { RefreshCcwIcon } from "@/registry/new-york/lib/icons"
import { SquareIcon } from "@/registry/new-york/lib/more-icons"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Button } from "@/registry/new-york/ui/button"
import {
  Message,
  MessageContent,
  MessageFooter
} from "@/registry/new-york/ui/message"
import { MessageBranch } from "@/registry/new-york/ui/message-branch"
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 4

// A script stands in for the model.
const drafts = [
  "Name the smallest thing that annoys you every week, and fix only that. A small finished tool teaches more than a large plan.",
  "Rebuild something you already use, such as a timer or a shopping list. You know how it should behave, so you can think about the code.",
  "Ask a friend what they still do by hand. A real person waiting for it is the best reason to finish.",
  "Pick a data set you're curious about and draw one chart from it. Each question it raises is the next feature."
]

const wordsOf = (index: number) => (drafts[index] ?? "").split(" ")

const MessageBranchDemoMessage = UiSchema.TaggedEnum({
  ChoseVersion: { index: Schema.Number },
  ClickedRegenerate: {},
  ClickedStop: {},
  ReceivedWord: {}
})

export const MessageBranchDemo = Html.component({
  name: "MessageBranchDemo",
  model: Schema.Struct({
    // How many words of each version have arrived.
    versions: Schema.Array(Schema.Number),
    shown: Schema.Number,
    status: Schema.Literals(["ready", "streaming"]),
    note: Schema.String
  }),
  message: MessageBranchDemoMessage
}).make({
  init: () => ({
    versions: [wordsOf(0).length, wordsOf(1).length],
    shown: 0,
    status: "ready",
    note: `A reply keeps up to ${LIMIT} versions.`
  }),
  update: {
    ChoseVersion: ($, { index }) => $.evolve({ shown: () => index }),
    ClickedRegenerate: ($) => {
      const count = $.model.versions.length

      // Refused: the script has four answers.
      return count >= LIMIT
        ? $.evolve({
          note: () => `All ${LIMIT} versions are written, so none was added.`
        })
        : $.evolve({
          versions: (versions) => [...versions, 0],
          shown: () => count,
          status: () => "streaming",
          note: () => `Writing version ${count + 1}.`
        })
    },
    ClickedStop: ($) =>
      $.evolve({
        status: () => "ready",
        note: () => "Stopped. The version keeps the words it has."
      }),
    // Words go to the newest version, whichever one is on screen.
    ReceivedWord: ($) => {
      const last = $.model.versions.length - 1
      const words = ($.model.versions[last] ?? 0) + 1
      const done = words >= wordsOf(last).length

      return $.evolve({
        versions: (versions) =>
          versions.map((count, index) => index === last ? words : count),
        status: () => done ? "ready" : "streaming",
        note: (note) => done ? `Version ${last + 1} is ready.` : note
      })
    }
  },
  subscriptions: ({ model }) =>
    model.status === "streaming"
      ? [
        Subscription.make(
          "words",
          Stream.tick("60 millis").pipe(
            Stream.map(() => MessageBranchDemoMessage.ReceivedWord())
          )
        )
      ]
      : [],
  view: (h, model) => {
    const streaming = model.status === "streaming"

    return h.div.class("flex min-h-60 w-full max-w-md flex-col gap-5").children(
      Message(h, { align: "end" }).children(
        MessageContent(h).children(
          Bubble(h, { variant: "muted" }).children(
            BubbleContent(h).children("What should I build to learn to code?")
          )
        )
      ),
      Message(h).children(
        MessageContent(h).children(
          h.p.class("leading-relaxed").children(
            wordsOf(model.shown).slice(0, model.versions[model.shown]).join(" ")
          ),
          MessageFooter(h, { class: "-ms-1.5 px-0" }).children(
            MessageBranch(h, {
              index: model.shown,
              count: model.versions.length,
              onChange: (index) =>
                MessageBranchDemoMessage.ChoseVersion({ index })
            }),
            Button(h, { variant: "ghost", size: "icon-xs" })
              .attr("aria-label", streaming ? "Stop" : "Regenerate")
              .on(
                "click",
                streaming
                  ? MessageBranchDemoMessage.ClickedStop()
                  : MessageBranchDemoMessage.ClickedRegenerate()
              )
              .children(Icon(h, streaming ? SquareIcon : RefreshCcwIcon))
          )
        )
      ),
      h.output.class("text-muted-foreground mt-auto text-sm").children(
        model.note
      )
    )
  }
})
