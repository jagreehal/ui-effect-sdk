// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Icon } from "@/registry/new-york/lib/icon"
import { FlaskConicalIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import type { TestSuite } from "@/registry/new-york/ui/test-results"
import { TestResults } from "@/registry/new-york/ui/test-results"
import { Trace, TraceLine, TraceTitle } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const suites: ReadonlyArray<TestSuite> = [
  {
    file: "berths.test.ts",
    tests: [
      { name: "lists the free berths", result: "passed" },
      { name: "refuses a boat that's too long", result: "passed" }
    ]
  },
  {
    file: "booking.test.ts",
    tests: [
      { name: "holds a berth for ten minutes", result: "passed" },
      {
        name: "frees the berth when payment fails",
        result: "failed",
        error:
          "AssertionError: expected 'held' to be 'free'\n\n    at booking.test.ts:64:31"
      },
      { name: "sends a receipt", result: "skipped" }
    ]
  }
]

/** What starts open: the way down to the failure. */
const failing = new Set([
  "run",
  "booking.test.ts",
  "booking.test.ts > frees the berth when payment fails"
])

const answer =
  "One of five tests fails: a berth stays held after its payment does. The receipt test is skipped."
    .split(" ")

const STEPS = 1 + answer.length

const TestResultsDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "TestResultsDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= 1 ? 1400 : 30).pipe(
          Effect.as(TestResultsDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

export const TestResultsDemo = Html.component({
  name: "TestResultsDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: TestResultsDemoMessage
}).make({
  init: () => ({ step: STEPS, opened: {} }),
  update: {
    ClickedReplay: ($) => $.set({ step: 0, opened: {} }).run(Play.make()),
    ReachedStep: ($, { step }) => $.evolve({ step: () => step }),
    ToggledLine: ($, { id, open }) =>
      $.evolve({ opened: (opened) => ({ ...opened, [id]: open }) })
  },
  view: (h, { opened, step }) => {
    return h.div.class("flex min-h-96 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Run the booking tests."),
        Trace(h).children(
          step === 0
            ? TraceLine(h, { status: "running" }).key("running").children(
              Icon(h, FlaskConicalIcon),
              TraceTitle(h).children("Running pnpm test booking")
            )
            : TestResults(h, {
              suites,
              isOpen: (id) => opened[id] ?? failing.has(id),
              onToggle: (id, open) =>
                TestResultsDemoMessage.ToggledLine({ id, open })
            })
        ),
        step > 1 &&
          h.p.children(answer.slice(0, step - 1).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", TestResultsDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
