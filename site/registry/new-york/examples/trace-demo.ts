// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  GlobeIcon
} from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import { CodeBlock, CodeBlockContent } from "@/registry/new-york/ui/code-block"
import {
  Trace,
  TraceCollapsible,
  TraceContent,
  TraceDescription,
  TraceLine,
  TraceTitle,
  TraceTrigger
} from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const steps = [
  {
    id: "thought",
    icon: CircleCheckIcon,
    running: "Thinking",
    title: "Thought",
    detail: "4s",
    failed: false,
    output: undefined
  },
  {
    id: "log",
    icon: CircleCheckIcon,
    running: "Running git log -1 --stat",
    title: "Ran git log -1 --stat",
    detail: undefined,
    failed: false,
    output: " Dockerfile | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)"
  },
  {
    id: "build",
    icon: CircleAlertIcon,
    running: "Running docker build .",
    title: "Failed to run docker build .",
    detail: "exit 1",
    failed: true,
    output: "ERROR: node:26-slim has no python3, needed by node-gyp"
  },
  {
    id: "sources",
    icon: GlobeIcon,
    running: "Searching the web",
    title: "Used 2 sources",
    detail: undefined,
    failed: false,
    output: undefined
  }
]

const sources = [
  {
    title: "node-gyp: installation",
    href: "https://github.com/nodejs/node-gyp"
  },
  {
    title: "Docker: multi-stage builds",
    href: "https://docs.docker.com/build/building/multi-stage/"
  }
]

const thought =
  "The build broke today, so the last commit is the place to start. Then I'll run the build to see the error."

const answer =
  "The last commit moved the image to node:26-slim, which leaves out Python. Install python3 in the build stage, or go back to the full image."
    .split(" ")

const STEPS = steps.length + answer.length

const TraceDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "TraceDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= steps.length ? 900 : 30).pipe(
          Effect.as(TraceDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

/** What a step opens onto. */
const Detail = <Msg>(h: Html.H<Msg>, step: typeof steps[number]) => {
  if (step.output !== undefined) {
    return CodeBlock(h, { size: "sm" }).children(
      CodeBlockContent(h, {
        text: step.output,
        label: `Output of ${step.title}`,
        highlight: false,
        wrap: true
      })
    )
  }

  return step.id === "thought" ?
    h.p.children(thought) :
    h.ul.class("space-y-1").children(
      sources.map((source) =>
        h.li.key(source.href).children(
          h.a
            .class(
              "hover:text-foreground focus-visible:ring-ring/50 rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3"
            )
            .attrs({
              href: source.href,
              target: "_blank",
              rel: "noreferrer"
            })
            .children(
              source.title,
              h.span.class("sr-only").children(
                " (opens in a new tab)"
              )
            )
        )
      )
    )
}

export const TraceDemo = Html.component({
  name: "TraceDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: TraceDemoMessage
}).make({
  init: () => ({ step: STEPS, opened: {} }),
  update: {
    ClickedReplay: ($) => $.set({ step: 0, opened: {} }).run(Play.make()),
    ReachedStep: ($, { step }) => $.evolve({ step: () => step }),
    ToggledLine: ($, { id, open }) =>
      $.evolve({ opened: (opened) => ({ ...opened, [id]: open }) })
  },
  view: (h, { opened, step }) => {
    const toggle = (id: string) => (open: boolean) =>
      TraceDemoMessage.ToggledLine({ id, open })

    return h.div.class("flex min-h-96 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Why did the image stop building?"),
        Trace(h).children(
          steps.slice(0, step + 1).map((item, index) => {
            const { detail, failed, icon, id, running, title } = item

            if (index === step) {
              return TraceLine(h, { status: "running" }).key(id).children(
                Icon(h, icon),
                TraceTitle(h).children(running)
              )
            }

            return TraceCollapsible(h)
              .key(`${id}-done`)
              .pipe(TraceCollapsible.open(opened[id] ?? failed, toggle(id)))
              .children(
                TraceTrigger(
                  h,
                  TraceLine(h, { status: failed ? "error" : "done" }).children(
                    Icon(h, icon),
                    TraceTitle(h).children(title),
                    detail !== undefined &&
                      TraceDescription(h).children(detail)
                  )
                ),
                TraceContent(h).children(
                  Detail(h, item)
                )
              )
          })
        ),
        step > steps.length &&
          h.p.children(answer.slice(0, step - steps.length).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", TraceDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
