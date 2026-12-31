import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, CopyIcon, XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { InputControl } from "@/registry/new-york/ui/input"
import { Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const ClipboardMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  CopiedValue: {},
  FailedCopy: {},
  FocusedValue: {},
  // `attempt` tells this wait from an earlier one that a new copy replaced.
  WaitedAfterCopy: { attempt: Schema.Number }
})

/** `Copied` comes once the value is on the clipboard. */
export const ClipboardEvents = UiSchema.TaggedEnum({ Copied: {} })

const CopyValue = Command.make(
  "Clipboard/CopyValue",
  { args: { value: Schema.String } },
  ({ value }) =>
    Effect.tryPromise(() => navigator.clipboard.writeText(value)).pipe(
      Effect.as(ClipboardMessage.CopiedValue()),
      Effect.orElseSucceed(() => ClipboardMessage.FailedCopy())
    )
)

const WaitAfterCopy = Command.make(
  "Clipboard/WaitAfterCopy",
  { args: { attempt: Schema.Number } },
  ({ attempt }) =>
    Effect.sleep("3 seconds").pipe(
      Effect.as(ClipboardMessage.WaitedAfterCopy({ attempt }))
    )
)

const Value = Html.ref("Clipboard.value", "input")

const looks = {
  idle: { icon: CopyIcon, text: "Copy" },
  copied: { icon: CheckIcon, text: "Copied" },
  failed: { icon: XIcon, text: "Copy" }
}

/**
 * Text that can't be edited, with a button that copies it:
 * `Clipboard(h, { props: { label: "Share link", value: url } })`.
 * When the browser refuses, it says so and selects the text for Ctrl+C.
 */
export const Clipboard = Html.component({
  name: "Clipboard",
  props: Schema.Struct({
    label: Schema.String,
    value: Schema.String,
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    outcome: Schema.Literals(["idle", "copied", "failed"]),
    attempt: Schema.Number
  }),
  message: ClipboardMessage,
  events: ClipboardEvents
}).make({
  init: () => ({ outcome: "idle" as const, attempt: 0 }),
  update: {
    ClickedCopy: ($) =>
      $.evolve({ attempt: (attempt) => attempt + 1 })
        .run(CopyValue.make({ value: $.props.value })),
    CopiedValue: ($) =>
      $.evolve({ outcome: () => "copied" })
        .run(WaitAfterCopy.make({ attempt: $.model.attempt }))
        .emit(ClipboardEvents.Copied()),
    FailedCopy: ($) =>
      $.evolve({ outcome: () => "failed" })
        .run(HtmlCommand.select(Value, () => Component.noop)),
    FocusedValue: ($) => $.run(HtmlCommand.select(Value, () => Component.noop)),
    WaitedAfterCopy: ($, { attempt }) =>
      attempt === $.model.attempt && $.model.outcome === "copied"
        ? $.evolve({ outcome: () => "idle" })
        : $.model
  },
  view: (h, { outcome }) => {
    const { label, value } = h.props
    const { icon, text } = looks[outcome]

    return h.div
      .class(cn("flex w-full flex-col gap-2 text-sm", h.props.class))
      .children(
        h.label.class("font-medium").attr("for", h.id("value")).children(label),
        h.div.class("flex gap-2").children(
          InputControl(h, { class: "flex-1 text-ellipsis" })
            .ref(Value)
            .id(h.id("value"))
            .attrs({ type: "text", readonly: "" })
            .value(value)
            .on("focus", ClipboardMessage.FocusedValue()),
          Button(h, { variant: "outline", class: "min-w-24" })
            .attr("aria-label", `Copy ${label.toLowerCase()}`)
            .on("click", ClipboardMessage.ClickedCopy())
            .children(Icon(h, icon), text)
        ),
        // Always here, so screen readers hear it change.
        h.p.attr("role", "status").class(
          outcome === "failed" ? "text-destructive" : "sr-only"
        ).children(
          outcome === "copied" && "Copied.",
          outcome === "failed" &&
            "Your browser didn't allow the copy. The text is selected: press Ctrl+C, or ⌘C on a Mac."
        )
      )
  }
})
