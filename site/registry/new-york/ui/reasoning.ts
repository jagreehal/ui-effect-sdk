import { Icon } from "@/registry/new-york/lib/icon"
import { BrainIcon } from "@/registry/new-york/lib/more-icons"
import {
  TraceCollapsible,
  TraceContent,
  TraceDescription,
  TraceLine,
  TraceTitle,
  TraceTrigger
} from "@/registry/new-york/ui/trace"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ReasoningMessage = UiSchema.TaggedEnum({
  ToggledReasoning: { open: Schema.Boolean }
})

/**
 * A model's thinking, on one line: open while it streams in, folded once it
 * ends, unless the reader opened or closed it. Give each reply its own key:
 * `Reasoning(h, { key: turn.id, props: { status: "thinking", text: turn.reasoning } })`.
 * Register its elements once: `import "@ui-sdk/web/collapsible"`.
 */
export const Reasoning = Html.component({
  name: "Reasoning",
  props: Schema.Struct({
    status: Schema.Literals(["thinking", "done"]),
    /** What it thought so far. A blank line starts a paragraph. */
    text: Schema.String,
    /** How long it took, such as "4s". */
    duration: Schema.optionalKey(Schema.String)
  }),
  // The reader's choice, or `null` until they make one.
  model: Schema.Struct({ open: Schema.NullOr(Schema.Boolean) }),
  message: ReasoningMessage
}).make({
  init: () => ({ open: null }),
  update: {
    ToggledReasoning: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) => {
    const { duration, status, text } = h.props
    const thinking = status === "thinking"

    const line = TraceLine(h, { status: thinking ? "running" : "done" })
      .children(
        Icon(h, BrainIcon),
        TraceTitle(h).children(thinking ? "Thinking" : "Thought"),
        duration !== undefined && TraceDescription(h).children(duration)
      )

    // Nothing to open until the first words are in.
    return text === "" ? line : TraceCollapsible(h)
      .class("block w-full")
      .pipe(
        TraceCollapsible.open(
          model.open ?? thinking,
          (open) => ReasoningMessage.ToggledReasoning({ open })
        )
      )
      .children(
        TraceTrigger(h, line),
        TraceContent(h).children(
          text.split("\n\n").map((paragraph, index) =>
            h.p.key(String(index)).children(paragraph)
          )
        )
      )
  }
})
