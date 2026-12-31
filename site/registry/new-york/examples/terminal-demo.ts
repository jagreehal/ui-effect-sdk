// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import { Button } from "@/registry/new-york/ui/button"
import { Terminal } from "@/registry/new-york/ui/terminal"
import { Trace } from "@/registry/new-york/ui/trace"
import { Effect, Schema, Stream } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const commands = [
  {
    command: "pnpm typecheck",
    exitCode: 0,
    output: ["> harbor@2.4.0 typecheck", "> tsc --noEmit"]
  },
  {
    command: "pnpm test",
    exitCode: 1,
    output: [
      "> harbor@2.4.0 test",
      "> vitest run",
      "",
      " ✓ src/tides.test.ts (12 tests) 38ms",
      " ✓ src/berths.test.ts (7 tests) 21ms",
      " ✓ src/invoice.test.ts (9 tests) 44ms",
      " ✓ src/crew.test.ts (5 tests) 17ms",
      " ✓ src/weather.test.ts (8 tests) 63ms",
      " ✗ src/ledger.test.ts (4 tests, 1 failed) 52ms",
      "",
      "   rounds a half cent up",
      "   expected 10.13, received 10.12",
      "",
      " Files  1 failed, 5 passed (6)",
      " Tests  1 failed, 44 passed (45)"
    ]
  }
] as const

const LINES = commands.reduce((sum, { output }) => sum + output.length, 0)

/** Each command with how many of its lines have printed after `step` of them. */
const progress = (step: number) =>
  commands.map((command, index) => {
    const before = commands.slice(0, index).reduce(
      (sum, { output }) => sum + output.length,
      0
    )

    return { ...command, started: step >= before, printed: step - before }
  })

const answer =
  "The types check out. One test fails: the ledger rounds half a cent down."
    .split(" ")

const STEPS = LINES + answer.length

const TerminalDemoMessage = UiSchema.TaggedEnum({
  ClickedReplay: {},
  ReachedStep: { step: Schema.Number },
  ToggledLine: { id: Schema.String, open: Schema.Boolean }
})

// `switch` cuts a replay short when another starts.
const Play = Command.make(
  "TerminalDemo.Play",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, STEPS).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(step <= LINES ? 220 : 30).pipe(
          Effect.as(TerminalDemoMessage.ReachedStep({ step }))
        )
      )
    )
)

export const TerminalDemo = Html.component({
  name: "TerminalDemo",
  model: Schema.Struct({
    /** How much of the run has happened. */
    step: Schema.Number,
    /** The lines the reader opened or closed. The rest follow the run. */
    opened: Schema.Record(Schema.String, Schema.Boolean)
  }),
  message: TerminalDemoMessage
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
      TerminalDemoMessage.ToggledLine({ id, open })

    return h.div.class("flex min-h-96 w-full max-w-sm flex-col gap-4 text-sm")
      .children(
        h.p.class("bg-muted ms-auto w-fit max-w-4/5 rounded-2xl px-3.5 py-2")
          .children("Check the types, then run the tests."),
        Trace(h).children(
          progress(step).filter(({ started }) => started).map(
            ({ command, exitCode, output, printed }) => {
              const ended = printed >= output.length

              return h.div.key(command).children(
                Terminal(h, {
                  command,
                  output: output.slice(0, Math.max(0, printed)).join("\n"),
                  exitCode: ended ? exitCode : undefined,
                  // Open while it prints, and after if it failed.
                  open: opened[command] ?? (!ended || exitCode !== 0),
                  onToggle: toggle(command)
                })
              )
            }
          )
        ),
        step > LINES &&
          h.p.children(answer.slice(0, step - LINES).join(" ")),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "mt-auto self-start"
        })
          .on("click", TerminalDemoMessage.ClickedReplay())
          .children("Replay")
      )
  }
})
