// Register the elements once, at your app's entry point: import "@ui-sdk/web/tooltip"
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  RefreshCcwIcon,
  XIcon
} from "@/registry/new-york/lib/icons"
import {
  Artifact,
  ArtifactAction,
  ArtifactActions,
  ArtifactContent,
  ArtifactDescription,
  ArtifactHeader,
  ArtifactTitle
} from "@/registry/new-york/ui/artifact"
import { Button } from "@/registry/new-york/ui/button"
import { CodeBlockContent } from "@/registry/new-york/ui/code-block"
import { Effect, Schema, Stream } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlFiles } from "effect/ui/html"

const code = `# When a boat can cross the harbour bar.
SAFETY = 0.5

def hours_to_cross(tides, draught):
    needed = draught + SAFETY
    return [hour for hour, depth in tides if depth >= needed]

tides = [(6, 1.4), (8, 2.6), (10, 3.9), (12, 3.1), (14, 1.8)]

for draught in (1.2, 2.1):
    hours = hours_to_cross(tides, draught)
    print(f"{draught} m can cross at {hours}")`

const ArtifactDemoMessage = UiSchema.TaggedEnum({
  ClickedRewrite: {},
  Wrote: { length: Schema.Number },
  ClickedCopy: {},
  CopiedCode: {},
  FailedCopy: {},
  ClickedDownload: {},
  ClickedClose: {},
  ClickedOpen: {}
})

const Write = Command.make(
  "ArtifactDemo.Write",
  { stream: true, mode: "switch" },
  () =>
    Stream.range(1, Math.ceil(code.length / 6)).pipe(
      Stream.mapEffect((step) =>
        Effect.sleep(20).pipe(
          Effect.as(ArtifactDemoMessage.Wrote({ length: step * 6 }))
        )
      )
    )
)

const Copy = Command.make(
  "ArtifactDemo.Copy",
  {},
  () =>
    Effect.tryPromise(() => navigator.clipboard.writeText(code)).pipe(
      Effect.as(ArtifactDemoMessage.CopiedCode()),
      Effect.orElseSucceed(() => ArtifactDemoMessage.FailedCopy())
    )
)

const Download = Command.make(
  "ArtifactDemo.Download",
  {},
  () =>
    HtmlFiles.download(
      new File([code], "crossing.py", { type: "text/x-python" })
    ).pipe(Effect.as(Component.noop))
)

const Panel = Html.ref("ArtifactDemo.panel", "section")

const OpenButton = Html.ref("ArtifactDemo.open", "button")

export const ArtifactDemo = Html.component({
  name: "ArtifactDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    /** How many characters are written: fewer than the code has while it's writing. */
    length: Schema.Number,
    copy: Schema.Literals(["idle", "copied", "failed"])
  }),
  message: ArtifactDemoMessage
}).make({
  init: () => ({ open: true, length: code.length, copy: "idle" as const }),
  update: {
    ClickedRewrite: ($) =>
      $.evolve({ length: () => 0, copy: () => "idle" as const }).run(
        Write.make()
      ),
    Wrote: ($, { length }) => $.evolve({ length: () => length }),
    ClickedCopy: ($) => $.run(Copy.make()),
    CopiedCode: ($) => $.evolve({ copy: () => "copied" as const }),
    FailedCopy: ($) => $.evolve({ copy: () => "failed" as const }),
    ClickedDownload: ($) => $.run(Download.make()),
    ClickedClose: ($) =>
      $.evolve({ open: () => false }).run(
        HtmlCommand.focus(OpenButton, () => Component.noop)
      ),
    ClickedOpen: ($) =>
      $.evolve({ open: () => true }).run(
        HtmlCommand.focus(Panel, () => Component.noop)
      )
  },
  view: (h, model) => {
    if (!model.open) {
      return Button(h, { variant: "outline" })
        .ref(OpenButton)
        .on("click", ArtifactDemoMessage.ClickedOpen())
        .children("Open crossing.py")
    }

    const writing = model.length < code.length

    const note = {
      idle: "Written by the tide agent",
      copied: "Copied",
      failed: "The browser blocked the clipboard"
    }[model.copy]

    return Artifact(h, { class: "h-96 max-w-2xl" })
      .ref(Panel)
      .attrs({ "aria-label": "crossing.py", tabindex: "-1" })
      .children(
        ArtifactHeader(h).children(
          h.div.class("min-w-0").children(
            ArtifactTitle(h).children("crossing.py"),
            ArtifactDescription(h).attr("role", "status").children(
              writing ? "Writing" : note
            )
          ),
          ArtifactActions(h).children(
            ArtifactAction(h, {
              label: "Copy",
              icon: model.copy === "copied" ? CheckIcon : CopyIcon,
              disabled: writing,
              onClick: ArtifactDemoMessage.ClickedCopy()
            }),
            ArtifactAction(h, {
              label: "Write it again",
              icon: RefreshCcwIcon,
              disabled: writing,
              onClick: ArtifactDemoMessage.ClickedRewrite()
            }),
            ArtifactAction(h, {
              label: "Download",
              icon: DownloadIcon,
              disabled: writing,
              onClick: ArtifactDemoMessage.ClickedDownload()
            }),
            ArtifactAction(h, {
              label: "Close",
              icon: XIcon,
              onClick: ArtifactDemoMessage.ClickedClose()
            })
          )
        ),
        ArtifactContent(h).children(
          CodeBlockContent(h, {
            text: code.slice(0, model.length),
            lineNumbers: true,
            label: "crossing.py"
          })
        )
      )
  }
})
