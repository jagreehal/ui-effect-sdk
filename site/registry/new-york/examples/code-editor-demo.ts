import { Button } from "@/registry/new-york/ui/button"
import { CodeEditor } from "@/registry/new-york/ui/code-editor"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 20

const start = `import { Effect } from "effect"

// Boats that can cross the bar right now.
const canCross = (depth: number) => (draught: number) => {
  const margin = 0.5

  return depth >= draught + margin
}

const program = Effect.sync(() => {
  const boats = [1.2, 2.1, 3.4]

  return boats.filter(canCross(2.8))
})`

const linesOf = (code: string) => code.split("\n").length

const CodeEditorDemoMessage = UiSchema.TaggedEnum({
  ChangedCode: { code: Schema.String },
  ClickedReset: {}
})

export const CodeEditorDemo = Html.component({
  name: "CodeEditorDemo",
  model: Schema.Struct({ code: Schema.String, full: Schema.Boolean }),
  message: CodeEditorDemoMessage
}).make({
  init: () => ({ code: start, full: false }),
  update: {
    // Refused: the snippet takes twenty lines at most.
    ChangedCode: ($, { code }) =>
      linesOf(code) > LIMIT
        ? $.evolve({ full: () => true })
        : $.evolve({ code: () => code, full: () => false }),
    ClickedReset: ($) => $.set({ code: start, full: false })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xl min-w-0 flex-col gap-3").children(
      CodeEditor(h, {
        key: "editor",
        props: {
          value: model.code,
          label: "crossing.ts",
          lineNumbers: true,
          class: "h-80"
        },
        onEmit: {
          Changed: ({ value }) =>
            CodeEditorDemoMessage.ChangedCode({ code: value })
        }
      }),
      h.div.class("flex items-center justify-between gap-3").children(
        h.output.class("text-muted-foreground text-sm").children(
          model.full
            ? `${LIMIT} lines is the most this snippet takes, so that change was left out.`
            : `${linesOf(model.code)} of ${LIMIT} lines.`
        ),
        Button(h, { variant: "outline", size: "sm" })
          .disabled(model.code === start)
          .on("click", CodeEditorDemoMessage.ClickedReset())
          .children("Reset")
      )
    )
})
