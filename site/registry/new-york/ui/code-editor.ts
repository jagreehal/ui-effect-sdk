import { cn } from "@/registry/new-york/lib/utils"
import { CodeTokens } from "@/registry/new-york/ui/code-block"
import { Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const INDENT = "  "

interface Edit {
  /** The range to replace. */
  readonly from: number
  readonly to: number
  readonly text: string
  /** The selection after it. */
  readonly start: number
  readonly end: number
}

interface Selection {
  readonly start: number
  readonly end: number
}

const lineStart = (value: string, at: number) =>
  value.lastIndexOf("\n", at - 1) + 1

/** Puts `text` in place of the selection, with the caret after it. */
const insert = ({ end, start }: Selection, text: string): Edit => ({
  from: start,
  to: end,
  text,
  start: start + text.length,
  end: start + text.length
})

/** Changes the start of every selected line, and keeps them selected. */
const shiftLines = (
  value: string,
  { end, start }: Selection,
  change: (line: string) => string
): Edit | undefined => {
  const from = lineStart(value, start)
  // Leaves out a last line the selection only reaches the start of.
  const last = end > start && value[end - 1] === "\n" ? end - 1 : end
  const next = value.indexOf("\n", last)
  const to = next === -1 ? value.length : next
  const before = value.slice(from, to)
  const lines = before.split("\n")
  const text = lines.map((line) => change(line)).join("\n")
  const first = lines[0] ?? ""

  return text === before ? undefined : {
    from,
    to,
    text,
    start: Math.max(from, start + change(first).length - first.length),
    // The selection still ends on the last line.
    end: Math.max(
      from + text.lastIndexOf("\n") + 1,
      end + text.length - before.length
    )
  }
}

/**
 * What Tab, Shift+Tab and Enter do to a text with this selection, or
 * `undefined` when they change nothing.
 */
export const editFor = (
  value: string,
  selection: Selection,
  key: "indent" | "outdent" | "enter"
): Edit | undefined => {
  const { end, start } = selection

  if (key === "outdent") {
    return shiftLines(
      value,
      selection,
      (line) => line.replace(/^(?: {1,2}|\t)/, "")
    )
  }

  const before = value.slice(lineStart(value, start), start)

  if (key === "enter") {
    const deeper = /[([{]\s*$/.test(before) ? INDENT : ""

    return insert(
      selection,
      `\n${/^[ \t]*/.exec(before)?.[0] ?? ""}${deeper}`
    )
  }

  return end > start
    ? shiftLines(value, selection, (line) => INDENT + line)
    // To the next tab stop, counted from the line's start.
    : insert(
      selection,
      " ".repeat(INDENT.length - before.length % INDENT.length)
    )
}

const CodeEditorMessage = UiSchema.TaggedEnum({
  TypedCode: { value: Schema.String },
  PressedKey: {
    key: Schema.Literals(["indent", "outdent", "enter"]),
    start: Schema.Number,
    end: Schema.Number
  },
  PressedEscape: {},
  LeftField: {}
})

export const CodeEditorEvents = UiSchema.TaggedEnum({
  Changed: { value: Schema.String }
})

// Typed as the user would, so the browser's undo takes it back and `input`
// reports it.
const TypeEdit = Command.make(
  "CodeEditor.TypeEdit",
  {
    args: {
      from: Schema.Number,
      to: Schema.Number,
      text: Schema.String,
      start: Schema.Number,
      end: Schema.Number
    }
  },
  ({ end, from, start, text, to }) =>
    Effect.sync(() => {
      const field = document.activeElement

      if (field instanceof HTMLTextAreaElement) {
        field.setSelectionRange(from, to)
        // oxlint-disable-next-line typescript/no-deprecated -- nothing else edits a field and keeps its undo history
        document.execCommand(text === "" ? "delete" : "insertText", false, text)
        field.setSelectionRange(start, end)
      }

      return Component.noop
    })
)

const editOf = ({ key, shift }: Html.KeyPayload) => {
  if (key === "Tab") {
    return shift ? "outdent" : "indent"
  }

  return key === "Enter" ? "enter" : undefined
}

const hasModifier = ({ alt, ctrl, meta }: Html.KeyPayload) =>
  ctrl || alt || meta

/** What a key means here, or `undefined` to leave it to the browser. */
const messageFor = (event: Html.KeyPayload, leaving: boolean) => {
  const { selectionEnd: end, selectionStart: start } = event

  if (event.composing || hasModifier(event)) {
    return undefined
  }

  if (event.key === "Escape") {
    return CodeEditorMessage.PressedEscape()
  }

  const key = event.key === "Tab" && leaving ? undefined : editOf(event)

  return key === undefined || start === null || end === null
    ? undefined
    : CodeEditorMessage.PressedKey({ key, start, end })
}

// The textarea lies on the colored code, so both need the same text metrics.
const text =
  "col-start-1 row-start-1 m-0 min-h-full min-w-full py-3 pe-4 font-mono text-base md:text-[13px] leading-6 whitespace-pre [font-variant-ligatures:none] [tab-size:2]"

/**
 * A text box for code. The Model owns the text:
 *
 * `CodeEditor(h, { key: "editor", props: { value: model.code, label: "tides.ts" }, onEmit: { Changed: ({ value }) => Message.ChangedCode({ value }) } })`
 *
 * Tab indents and Shift+Tab outdents. Escape, then Tab, leaves.
 */
export const CodeEditor = Html.component({
  name: "CodeEditor",
  props: Schema.Struct({
    value: Schema.String,
    /** Names the text box for screen readers. */
    label: Schema.String,
    lineNumbers: Schema.optionalKey(Schema.Boolean),
    class: Schema.optionalKey(Schema.String)
  }),
  // After Escape, the next Tab moves focus instead of indenting.
  model: Schema.Struct({ leaving: Schema.Boolean }),
  message: CodeEditorMessage,
  events: CodeEditorEvents
}).make({
  init: () => ({ leaving: false }),
  update: {
    TypedCode: ($, { value }) =>
      $.evolve({ leaving: () => false }).emit(
        CodeEditorEvents.Changed({ value })
      ),
    PressedKey: ($, { end, key, start }) => {
      const edit = editFor($.props.value, { start, end }, key)

      return edit === undefined ? $.model : $.run(TypeEdit.make(edit))
    },
    PressedEscape: ($) => $.evolve({ leaving: () => true }),
    LeftField: ($) =>
      $.model.leaving ? $.evolve({ leaving: () => false }) : $.model
  },
  view: (h, model) => {
    const { label, lineNumbers = false, value } = h.props

    const lines = value.split("\n")
    const gutter = lineNumbers ? "ps-14" : "ps-4"

    return h.div
      .class(
        cn(
          "bg-card has-focus-visible:ring-ring/50 relative w-full min-w-0 overflow-auto rounded-xl border has-focus-visible:ring-3",
          h.props.class
        )
      )
      .attr("dir", "ltr")
      .children(
        h.div.class("grid min-h-full w-max min-w-full").children(
          h.pre.class(cn(text, "pointer-events-none")).attr(
            "aria-hidden",
            "true"
          ).children(
            lines.map((line, index) =>
              h.span.key(String(index)).class("flex min-h-6").children(
                lineNumbers &&
                  h.span.class(
                    "text-muted-foreground w-10 shrink-0 text-end select-none"
                  ).children(String(index + 1)),
                h.span.class("ps-4").children(
                  CodeTokens(h, line)
                )
              )
            )
          ),
          h.textarea
            .class(
              cn(
                text,
                gutter,
                "caret-foreground selection:bg-primary/25 resize-none overflow-hidden border-0 bg-transparent text-transparent outline-none selection:text-transparent"
              )
            )
            .attrs({
              "aria-label": label,
              "aria-description":
                "Tab indents. To leave, press Escape, then Tab.",
              spellcheck: "false",
              autocapitalize: "none",
              autocomplete: "off",
              wrap: "off"
            })
            .value(value)
            .on(
              "input",
              (event) => CodeEditorMessage.TypedCode({ value: event.value })
            )
            .on("keydown", (event) => messageFor(event, model.leaving), {
              preventDefault: true
            })
            .on("blur", CodeEditorMessage.LeftField())
        )
      )
  }
})
