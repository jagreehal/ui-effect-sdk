import { Icon } from "@/registry/new-york/lib/icon"
import { CheckIcon, XIcon } from "@/registry/new-york/lib/icons"
import { PencilIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { inputClass } from "@/registry/new-york/ui/input"
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const EditableMessage = UiSchema.TaggedEnum({
  OpenedField: {},
  TypedDraft: { draft: Schema.String },
  PressedEnter: {},
  LeftField: {},
  /** By Escape or the button. */
  CancelledEdit: {}
})

/** `Saved` carries the new text. The parent's `update` decides whether it takes. */
export const EditableEvents = UiSchema.TaggedEnum({
  Saved: { value: Schema.String }
})

const keys = new Map<string, typeof EditableMessage.Type>([
  ["Enter", EditableMessage.PressedEnter()],
  ["Escape", EditableMessage.CancelledEdit()]
])

const Field = Html.ref("Editable.field", "input")

const Preview = Html.ref("Editable.preview", "button")

/**
 * Text that turns into a field when pressed. Enter or leaving the field
 * saves, Escape puts the old text back. The draft is the component's; the
 * saved text is the parent's:
 *
 * `Editable(h, { key: "name", props: { value: model.name, label: "Name" }, onEmit: { Saved: ({ value }) => Message.RenamedUser({ value }) } })`
 */
export const Editable = Html.component({
  name: "Editable",
  props: Schema.Struct({
    value: Schema.String,
    /** Names the text, the field and the buttons for screen readers. */
    label: Schema.String,
    placeholder: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  // The draft while the field is open, or `null` while it's text.
  model: Schema.Struct({ draft: Schema.NullOr(Schema.String) }),
  message: EditableMessage,
  events: EditableEvents
}).make({
  init: () => ({ draft: null }),
  update: {
    OpenedField: ($) =>
      $.evolve({ draft: () => $.props.value }).run(
        HtmlCommand.select(Field, () => Component.noop)
      ),
    TypedDraft: ($, { draft }) =>
      $.model.draft === null ? $.model : $.evolve({ draft: () => draft }),
    PressedEnter: ($) =>
      $.model.draft === null
        ? $.model
        : $.evolve({ draft: () => null }).emit(
          EditableEvents.Saved({ value: $.model.draft })
        ).run(HtmlCommand.focus(Preview, () => Component.noop)),
    // Enter, Escape and Cancel close the field first, so its blur saves nothing.
    LeftField: ($) =>
      $.model.draft === null
        ? $.model
        : $.evolve({ draft: () => null }).emit(
          EditableEvents.Saved({ value: $.model.draft })
        ),
    CancelledEdit: ($) =>
      $.evolve({ draft: () => null }).run(
        HtmlCommand.focus(Preview, () => Component.noop)
      )
  },
  view: (h, model) => {
    const { label, placeholder, value } = h.props

    return h.div.class(
      cn("flex w-full min-w-0 items-center gap-1", h.props.class)
    )
      .children(
        ...(model.draft === null
          ? [
            h.button
              .key("preview")
              .ref(Preview)
              .class(
                "hover:bg-muted focus-visible:ring-ring/50 h-8 min-w-0 flex-1 cursor-text truncate rounded-lg px-2.5 text-start text-sm outline-none focus-visible:ring-3"
              )
              .attrs({ type: "button", "aria-label": `${label}: ${value}` })
              .on("click", EditableMessage.OpenedField())
              .children(
                value === ""
                  ? h.span.class("text-muted-foreground").children(
                    placeholder ?? "Empty"
                  )
                  : value
              ),
            Button(h, { variant: "ghost", size: "icon" })
              .key("edit")
              .attr("aria-label", `Edit ${label}`)
              .on("click", EditableMessage.OpenedField())
              .children(Icon(h, PencilIcon))
          ]
          : [
            h.input
              .key("field")
              .ref(Field)
              .class(cn(inputClass, "flex-1"))
              .attrs({ "aria-label": label, placeholder })
              .value(model.draft)
              .on(
                "input",
                ({ value: draft }) => EditableMessage.TypedDraft({ draft })
              )
              .on(
                "keydown",
                ({ composing, key }) => composing ? undefined : keys.get(key),
                { preventDefault: true }
              )
              .on("blur", EditableMessage.LeftField()),
            // Both are for the pointer: Escape and Enter do the same, and Tab
            // out of the field saves. pointerdown, before that blur can.
            Button(h, { variant: "ghost", size: "icon" })
              .key("cancel")
              .attrs({ "aria-label": `Cancel ${label}`, tabindex: "-1" })
              .on("pointerdown", EditableMessage.CancelledEdit(), {
                preventDefault: true
              })
              .on("click", EditableMessage.CancelledEdit())
              .children(Icon(h, XIcon)),
            // Leaving the field saves, so this only has to take the press.
            Button(h, { variant: "ghost", size: "icon" })
              .key("save")
              .attrs({ "aria-label": `Save ${label}`, tabindex: "-1" })
              .on("click", EditableMessage.LeftField())
              .children(Icon(h, CheckIcon))
          ])
      )
  }
})
