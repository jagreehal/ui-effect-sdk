import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import { SearchIcon } from "@/registry/new-york/lib/icons"
import { CodeBlock, CodeBlockContent } from "@/registry/new-york/ui/code-block"
import type { TraceStatus } from "@/registry/new-york/ui/trace"
import {
  Trace,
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

/**
 * One step an agent took. Its title says the state, "Searching" or
 * "Searched". With `output`, it opens onto what it got back:
 * `ChainOfThoughtStep(h, { icon: FileIcon, title: "Read deploy.log", output: "..." })`.
 */
export const ChainOfThoughtStep = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly icon: IconData
    readonly title: string
    readonly detail?: string | undefined
    readonly status?: TraceStatus | undefined
    readonly output?: string | undefined
  }
) => {
  const line = TraceLine(h, { status: options.status }).children(
    Icon(h, options.icon),
    TraceTitle(h).children(options.title),
    options.detail !== undefined &&
      TraceDescription(h).children(options.detail)
  )

  return options.output === undefined || options.output === ""
    ? line
    : TraceCollapsible(h)
      .class("block w-full")
      .children(
        TraceTrigger(h, line),
        TraceContent(h).children(
          CodeBlock(h, {
            size: "sm",
            variant: options.status === "error" ? "destructive" : "default"
          }).children(
            CodeBlockContent(h, {
              text: options.output,
              wrap: true,
              highlight: false,
              label: options.title
            })
          )
        )
      )
}

const ChainOfThoughtMessage = UiSchema.TaggedEnum({
  ToggledSteps: { open: Schema.Boolean }
})

/**
 * An agent's tool calls under one line: open while they run, folded once the
 * answer starts, unless the reader opened or closed it. The steps go in its
 * slot: `ChainOfThought(h, { key: turn.id, props: { status: "running", title: "Researching" }, slots: { steps: [ChainOfThoughtStep(h, ...)] } })`.
 * Register its elements once: `import "@ui-sdk/web/collapsible"`.
 */
export const ChainOfThought = Html.component({
  name: "ChainOfThought",
  props: Schema.Struct({
    status: Schema.Literals(["running", "done", "error"]),
    title: Schema.String,
    /** After the title, such as "1 failed": it shows even while the steps are folded. */
    detail: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ open: Schema.NullOr(Schema.Boolean) }),
  message: ChainOfThoughtMessage,
  slots: ["steps"]
}).make({
  init: () => ({ open: null }),
  update: {
    ToggledSteps: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) => {
    const { detail, status, title } = h.props

    return TraceCollapsible(h)
      .class("block w-full")
      .pipe(
        TraceCollapsible.open(
          model.open ?? status === "running",
          (open) => ChainOfThoughtMessage.ToggledSteps({ open })
        )
      )
      .children(
        TraceTrigger(
          h,
          TraceLine(h, { status }).children(
            Icon(h, SearchIcon),
            TraceTitle(h).children(title),
            detail !== undefined &&
              TraceDescription(h, { class: "text-current" }).children(detail)
          )
        ),
        TraceContent(h).children(Trace(h).children(h.slots.steps))
      )
  }
})
