import { Icon } from "@/registry/new-york/lib/icon"
import { TerminalIcon } from "@/registry/new-york/lib/icons"
import { Bubble, BubbleContent } from "@/registry/new-york/ui/bubble"
import { Button } from "@/registry/new-york/ui/button"
import {
  Confirmation,
  ConfirmationDeny
} from "@/registry/new-york/ui/confirmation"
import { TraceLine, TraceTitle } from "@/registry/new-york/ui/trace"
import { Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const command = "rm -rf exports/2024"

const ConfirmationDemoMessage = UiSchema.TaggedEnum({
  ClickedSend: {},
  DeniedCommand: {},
  ApprovedCommand: {},
  FinishedCommand: {},
  ClickedReset: {}
})

// A timer stands in for the command.
const RunCommand = Command.make(
  "RunCommand",
  {},
  () =>
    Effect.sleep("1200 millis").pipe(
      Effect.as(ConfirmationDemoMessage.FinishedCommand())
    )
)

const Main = Html.ref("ConfirmationDemo.main", "button")

const outcomes = {
  running: { status: "running", title: `Running ${command}`, reply: "" },
  ran: {
    status: "done",
    title: `Ran ${command}`,
    reply: "Deleted 48 files. The 2025 exports are untouched."
  },
  denied: {
    status: "error",
    title: `Denied ${command}`,
    reply: "I left the folder alone. All 48 files are still there."
  }
} as const

export const ConfirmationDemo = Html.component({
  name: "ConfirmationDemo",
  model: Schema.Struct({
    step: Schema.Literals(["idle", "asked", "running", "ran", "denied"])
  }),
  message: ConfirmationDemoMessage
}).make({
  init: () => ({ step: "idle" }),
  update: {
    ClickedSend: ($) =>
      $.set({ step: "asked" }).run(
        HtmlCommand.focus(ConfirmationDeny, () => Component.noop)
      ),
    // The buttons leave with the question, so focus goes to Reset.
    DeniedCommand: ($) =>
      $.set({ step: "denied" }).run(
        HtmlCommand.focus(Main, () => Component.noop)
      ),
    // Only a question that's still open can be approved.
    ApprovedCommand: ($) =>
      $.model.step === "asked"
        ? $.set({ step: "running" }).run(
          RunCommand.make(),
          HtmlCommand.focus(Main, () => Component.noop)
        )
        : $.model,
    FinishedCommand: ($) => $.set({ step: "ran" }),
    ClickedReset: ($) =>
      $.set({ step: "idle" }).run(Command.interrupt(RunCommand))
  },
  view: (h, { step }) =>
    h.div.class("flex min-h-64 w-full max-w-md flex-col gap-4 text-sm")
      .children(
        step !== "idle" && Bubble(h, { variant: "muted", align: "end" })
          .key("sent")
          .children(BubbleContent(h).children("Free up some disk space.")),
        step === "asked" && Confirmation(h, {
          title: `Run ${command}?`,
          description: "It deletes 48 files, and there is no undo.",
          onDeny: ConfirmationDemoMessage.DeniedCommand(),
          onApprove: ConfirmationDemoMessage.ApprovedCommand()
        }).key("question"),
        h.div.key("outcome").class("flex flex-col gap-4").attr("role", "status")
          .children(
            step !== "idle" && step !== "asked" && [
              TraceLine(h, { status: outcomes[step].status }).key("line")
                .children(
                  Icon(h, TerminalIcon),
                  TraceTitle(h).children(outcomes[step].title)
                ),
              h.p.key("reply").children(outcomes[step].reply)
            ]
          ),
        Button(h, { variant: "outline", class: "mt-auto w-fit" })
          .key("main")
          .ref(Main)
          .on(
            "click",
            step === "idle"
              ? ConfirmationDemoMessage.ClickedSend()
              : ConfirmationDemoMessage.ClickedReset()
          )
          .children(step === "idle" ? "Free up some disk space" : "Reset")
      )
})
