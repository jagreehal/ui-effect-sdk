// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import {
  CalculatorIcon,
  FileTextIcon,
  GlobeIcon
} from "@/registry/new-york/lib/icons"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Button } from "@/registry/new-york/ui/button"
import {
  ChainOfThought,
  ChainOfThoughtStep
} from "@/registry/new-york/ui/chain-of-thought"
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// A script stands in for the agent.
const steps = [
  {
    icon: FileTextIcon,
    waiting: "Read the energy bill",
    running: "Reading the energy bill",
    done: "Read the energy bill",
    failed: "Read the energy bill",
    output: "March      212 kWh\nApril      198 kWh\nMay        341 kWh",
    error: undefined
  },
  {
    icon: GlobeIcon,
    waiting: "Look up the May weather",
    running: "Looking up the May weather",
    done: "Looked up the May weather",
    failed: "Failed to look up the May weather",
    output: "Average high 19 °C, two degrees under normal.",
    error: "The weather service didn't answer within 10 seconds."
  },
  {
    icon: CalculatorIcon,
    waiting: "Compare hour by hour",
    running: "Comparing hour by hour",
    done: "Compared hour by hour",
    failed: "Compared hour by hour",
    output: "01:00 to 05:00 went from 0.2 to 1.4 kWh an hour.",
    error: undefined
  }
]

const answers = {
  whole:
    "Something new runs at night. It wasn't the weather: May was cooler than usual. A 1.2 kW load from one to five fits a water heater whose timer was reset.",
  partial:
    "Something new runs at night, from one to five. I couldn't check the weather, but heating or cooling rarely keeps such exact hours. Look at the water heater's timer first."
} as const

type Outcome = "whole" | "partial"

type StepStatus = "pending" | "running" | "done" | "error"

/** How far step `index` got, with `finished` steps behind the agent. */
const statusOf = (
  index: number,
  finished: number,
  outcome: Outcome
): StepStatus => {
  if (index > finished) {
    return "pending"
  }

  if (index === finished) {
    return "running"
  }

  return outcome === "partial" && steps[index]?.error !== undefined
    ? "error"
    : "done"
}

const viewOf = (step: typeof steps[number], status: StepStatus) =>
  ({
    pending: { title: step.waiting, output: undefined },
    running: { title: step.running, output: undefined },
    done: { title: step.done, output: step.output },
    error: { title: step.failed, output: step.error }
  })[status]

const summaryOf = (finished: number, outcome: Outcome) => {
  if (finished < steps.length) {
    return { status: "running" as const, title: "Researching" }
  }

  const title = `Researched in ${steps.length} steps`

  return outcome === "partial"
    ? { status: "error" as const, title, detail: "1 failed" }
    : { status: "done" as const, title }
}

const ChainOfThoughtDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: { outcome: Schema.Literals(["whole", "partial"]) },
  FinishedStep: {}
})

export const ChainOfThoughtDemo = Html.component({
  name: "ChainOfThoughtDemo",
  model: Schema.Struct({
    // Counts the replies, so each gets a line of its own.
    run: Schema.Number,
    finished: Schema.Number,
    // `partial`: the agent answers without the weather step.
    outcome: Schema.Literals(["whole", "partial"])
  }),
  message: ChainOfThoughtDemoMessage
}).make({
  init: () => ({ run: 0, finished: steps.length, outcome: "whole" }),
  update: {
    ClickedReplay: ($, { outcome }) =>
      $.set({ run: $.model.run + 1, finished: 0, outcome }),
    FinishedStep: ($) => $.evolve({ finished: (finished) => finished + 1 })
  },
  subscriptions: ({ model }) =>
    model.finished < steps.length
      ? [
        Subscription.make(
          "steps",
          model.run,
          () =>
            Stream.tick("1200 millis").pipe(
              Stream.drop(1),
              Stream.map(() => ChainOfThoughtDemoMessage.FinishedStep())
            )
        )
      ]
      : [],
  view: (h, model) => {
    const running = model.finished < steps.length

    return h.div.class("flex min-h-88 w-full max-w-md flex-col gap-4 text-sm")
      .children(
        Bubble(h, { variant: "muted", align: "end" }).children(
          BubbleContent(h).children("Why did my power bill jump in May?")
        ),
        ChainOfThought(h, {
          key: String(model.run),
          props: summaryOf(model.finished, model.outcome),
          slots: {
            steps: steps.map((step, index) => {
              const status = statusOf(index, model.finished, model.outcome)

              return h.div.key(String(index)).children(
                ChainOfThoughtStep(h, {
                  icon: step.icon,
                  status,
                  ...viewOf(step, status)
                })
              )
            })
          }
        }),
        h.p.class("leading-relaxed").attr("role", "status").children(
          running ? "" : answers[model.outcome]
        ),
        h.div.class("mt-auto flex flex-wrap gap-2").children(
          Button(h, { variant: "outline", size: "sm" })
            .on(
              "click",
              ChainOfThoughtDemoMessage.ClickedReplay({ outcome: "whole" })
            )
            .children("Replay"),
          Button(h, { variant: "outline", size: "sm" })
            .on(
              "click",
              ChainOfThoughtDemoMessage.ClickedReplay({ outcome: "partial" })
            )
            .children("Replay with a failed step")
        )
      )
  }
})
