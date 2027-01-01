import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Button } from "@/registry/new-york/ui/button"
import { Checkpoint } from "@/registry/new-york/ui/checkpoint"
import { Message, MessageContent } from "@/registry/new-york/ui/message"
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const script = [
  {
    ask: "Turn my notes into an outline.",
    reply: "Done: five sections, with your three quotes in the second.",
    label: "Outline written"
  },
  {
    ask: "Cut it to one page.",
    reply: "Cut the history section and joined the last two.",
    label: "Cut to a page"
  },
  {
    ask: "Make it friendlier.",
    reply: "Rewrote the opening, and swapped the jargon for plain words.",
    label: "Tone softened"
  }
]

const CheckpointDemoMessage = UiSchema.TaggedEnum({
  RestoredCheckpoint: { index: Schema.Number },
  ClickedContinue: {}
})

const Continue = Html.ref("CheckpointDemo.continue", "button")

export const CheckpointDemo = Html.component({
  name: "CheckpointDemo",
  model: Schema.Struct({ turns: Schema.Number, note: Schema.String }),
  message: CheckpointDemoMessage
}).make({
  init: () => ({ turns: 3, note: "Restore takes the chat back to a turn." }),
  update: {
    // Restore leaves with the turns it dropped, so focus goes to Continue.
    RestoredCheckpoint: ($, { index }) => {
      const dropped = $.model.turns - index - 1

      return $.set({
        turns: index + 1,
        note: `Back at "${script[index]?.label}": ${dropped} turn${
          dropped === 1 ? "" : "s"
        } dropped.`
      }).run(HtmlCommand.focus(Continue, () => Component.noop))
    },
    ClickedContinue: ($) =>
      // Refused: the script ends here.
      $.model.turns === script.length
        ? $.evolve({ note: () => "That's the last turn. Restore one first." })
        : $.evolve({
          turns: (turns) => turns + 1,
          note: () => `Sent "${script[$.model.turns]?.ask}"`
        })
  },
  view: (h, model) =>
    h.div.class("flex min-h-112 w-full max-w-sm flex-col gap-4").children(
      script.slice(0, model.turns).map(({ ask, label, reply }, index) =>
        h.div.key(label).class("flex flex-col gap-4 text-sm").children(
          Message(h, { align: "end" }).children(
            MessageContent(h).children(
              Bubble(h, { variant: "muted" }).children(
                BubbleContent(h).children(ask)
              )
            )
          ),
          h.p(reply),
          Checkpoint(h, {
            label,
            onRestore: index < model.turns - 1
              ? CheckpointDemoMessage.RestoredCheckpoint({ index })
              : undefined
          })
        )
      ),
      h.div.class("mt-auto flex items-center gap-3").children(
        Button(h, { variant: "outline" })
          .ref(Continue)
          .on("click", CheckpointDemoMessage.ClickedContinue())
          .children("Continue"),
        h.output.class("text-muted-foreground text-sm").children(model.note)
      )
    )
})
