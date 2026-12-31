import { Icon } from "@/registry/new-york/lib/icon"
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon
} from "@/registry/new-york/lib/icons"
import { FileCodeIcon, WrapTextIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle
} from "@/registry/new-york/ui/code-block"
import { Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html, HtmlFiles } from "effect/ui/html"

const code = `import { Effect, Schedule } from "effect"
import { Tides } from "./Tides.ts"

// The tide service drops a request now and then.
export const nextHighTide = (port: string) =>
  Effect.gen(function*() {
    const tides = yield* Tides
    const today = yield* tides.forPort(port).pipe(
      Effect.retry({ times: 3, schedule: Schedule.exponential("200 millis") }),
      Effect.timeout("5 seconds")
    )

    return today.find(({ kind }) => kind === "high")
  })`

const CodeBlockDemoMessage = UiSchema.TaggedEnum({
  ToggledWrap: {},
  ClickedDownload: {},
  ClickedCopy: {},
  CopiedCode: {},
  FailedCopy: {}
})

const Copy = Command.make(
  "CodeBlockDemo.Copy",
  {},
  () =>
    Effect.tryPromise(() => navigator.clipboard.writeText(code)).pipe(
      Effect.as(CodeBlockDemoMessage.CopiedCode()),
      Effect.orElseSucceed(() => CodeBlockDemoMessage.FailedCopy())
    )
)

const Download = Command.make(
  "CodeBlockDemo.Download",
  {},
  () =>
    HtmlFiles.download(
      new File([code], "nextHighTide.ts", { type: "text/plain" })
    ).pipe(Effect.as(Component.noop))
)

export const CodeBlockDemo = Html.component({
  name: "CodeBlockDemo",
  model: Schema.Struct({
    wrap: Schema.Boolean,
    copy: Schema.Literals(["idle", "copied", "failed"])
  }),
  message: CodeBlockDemoMessage
}).make({
  init: () => ({ wrap: false, copy: "idle" as const }),
  update: {
    ToggledWrap: ($) => $.evolve({ wrap: (wrap) => !wrap }),
    ClickedDownload: ($) => $.run(Download.make()),
    ClickedCopy: ($) => $.run(Copy.make()),
    CopiedCode: ($) => $.evolve({ copy: () => "copied" as const }),
    FailedCopy: ($) => $.evolve({ copy: () => "failed" as const })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-lg min-w-0 flex-col gap-3").children(
      CodeBlock(h).children(
        CodeBlockHeader(h).children(
          CodeBlockTitle(h).children(
            Icon(h, FileCodeIcon),
            "src/nextHighTide.ts"
          ),
          CodeBlockActions(h).children(
            Button(h, {
              variant: "ghost",
              size: "icon-sm",
              class: "aria-pressed:bg-muted aria-pressed:text-foreground"
            })
              .attrs({
                "aria-label": "Wrap lines",
                "aria-pressed": model.wrap ? "true" : "false"
              })
              .on("click", CodeBlockDemoMessage.ToggledWrap())
              .children(Icon(h, WrapTextIcon)),
            Button(h, { variant: "ghost", size: "icon-sm" })
              .attr("aria-label", "Download")
              .on("click", CodeBlockDemoMessage.ClickedDownload())
              .children(Icon(h, DownloadIcon)),
            Button(h, { variant: "ghost", size: "icon-sm" })
              .attr("aria-label", "Copy")
              .on("click", CodeBlockDemoMessage.ClickedCopy())
              .children(
                Icon(h, model.copy === "copied" ? CheckIcon : CopyIcon)
              )
          )
        ),
        CodeBlockContent(h, {
          text: code,
          lineNumbers: true,
          wrap: model.wrap,
          marks: { 9: "highlighted", 10: "highlighted" },
          label: "src/nextHighTide.ts"
        })
      ),
      h.output.class("text-muted-foreground min-h-5 text-sm").children(
        {
          idle: "Lines 9 and 10 retry and give up.",
          copied: "Copied.",
          failed: "The browser blocked the clipboard."
        }[model.copy]
      )
    )
})
