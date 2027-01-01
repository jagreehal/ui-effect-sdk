import { Icon } from "@/registry/new-york/lib/icon"
import { XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

const TagsInputMessage = UiSchema.TaggedEnum({
  TypedDraft: { draft: Schema.String },
  PressedEnter: {},
  PressedKey: { key: Schema.String },
  LeftField: {},
  ClickedRemove: { tag: Schema.String },
  ClickedClear: {}
})

/** `Changed` carries the whole new list. The parent's `update` decides whether it takes. */
export const TagsInputEvents = UiSchema.TaggedEnum({
  Changed: { value: Schema.Array(Schema.String) }
})

const Field = Html.ref("TagsInput.field", "input")

/** Adds comma-separated text to a list. What doesn't fit stays in the field, with the reason. */
export const addTags = (
  value: ReadonlyArray<string>,
  text: string,
  max: number
) => {
  const next = [...value]
  const rest: Array<string> = []
  let note = ""

  for (const tag of tagsIn(text)) {
    if (tag === "") {
      continue
    }

    if (next.some((other) => other.toLowerCase() === tag.toLowerCase())) {
      rest.push(tag)
      note = `${tag} is already in the list.`
    } else if (next.length >= max) {
      rest.push(tag)
      note = `The list is full at ${max}.`
    } else {
      next.push(tag)
    }
  }

  return { value: next, rest: rest.join(", "), note }
}

const tagsIn = (text: string) => text.split(",").map((tag) => tag.trim())

/** Whether text is refused tags being edited, rather than new ones typed or pasted. */
const isEdit = (before: string, after: string) => {
  const kept = tagsIn(before)
  const tags = tagsIn(after)

  return tags.length <= kept.length && tags.some((tag) => kept.includes(tag))
}

/** A tag marked with the keys, and the one marked next if the parent lets it go. */
const Mark = Schema.Struct({
  tag: Schema.String,
  successor: Schema.NullOr(Schema.String)
})

const markAt = (value: ReadonlyArray<string>, index: number) => {
  const tag = value.at(index)

  return tag === undefined ? null : { tag, successor: null }
}

/** The marked tag, or the one after it once the parent has removed that. */
const markedIn = (
  value: ReadonlyArray<string>,
  mark: typeof Mark.Type | null
) =>
  value.find((tag) => tag === mark?.tag) ??
    value.find((tag) => tag === mark?.successor) ?? null

/** The tag to mark once Backspace or Delete has removed `marked`. */
const successorOf = (
  value: ReadonlyArray<string>,
  marked: string,
  key: string
) => {
  const index = value.indexOf(marked)

  // Backspace goes on to the tag before, Delete to the one after.
  return value[key === "Backspace" && index > 0 ? index - 1 : index + 1] ??
    null
}

const keys = new Set([
  "Backspace",
  "Delete",
  "ArrowLeft",
  "ArrowRight",
  "Escape"
])

/**
 * A field that holds a list of tags. Enter or a comma adds one, and pasting
 * a comma-separated list adds them all. In the empty field, Backspace or an
 * arrow key marks a tag, and Backspace or Delete then removes it. A text
 * input drops line breaks, so a pasted column becomes one tag.
 *
 * `TagsInput(h, { props: { value: model.labels, label: "Labels", max: 5 }, onEmit: { Changed: ({ value }) => Message.ChangedLabels({ value }) } })`
 */
export const TagsInput = Html.component({
  name: "TagsInput",
  props: Schema.Struct({
    value: Schema.Array(Schema.String),
    /** Names the group and the field for screen readers. */
    label: Schema.String,
    placeholder: Schema.optionalKey(Schema.String),
    max: Schema.optionalKey(Schema.Number),
    disabled: Schema.optionalKey(Schema.Boolean),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    draft: Schema.String,
    /** `null` while typing. */
    mark: Schema.NullOr(Mark),
    note: Schema.String
  }),
  message: TagsInputMessage,
  events: TagsInputEvents
}).make({
  init: () => ({ draft: "", mark: null, note: "" }),
  update: ($, message) => {
    const { max = Number.POSITIVE_INFINITY, value } = $.props

    const add = (text: string) => {
      const added = addTags(value, text, max)

      const next = $.evolve({
        draft: () => added.rest,
        mark: () => null,
        note: () => added.note
      })

      return added.value.length === value.length
        ? next
        : next.emit(TagsInputEvents.Changed({ value: added.value }))
    }

    const press = (key: string) => {
      const marked = markedIn(value, $.model.mark)
      const index = marked === null ? value.length : value.indexOf(marked)

      if (key === "Escape") {
        return $.evolve({ mark: () => null })
      }

      if (key === "ArrowLeft" || (key === "Backspace" && marked === null)) {
        return $.evolve({ mark: () => markAt(value, Math.max(0, index - 1)) })
      }

      if (key === "ArrowRight") {
        return $.evolve({ mark: () => markAt(value, index + 1) })
      }

      return marked === null
        ? $.model
        : $.evolve({
          mark: () => ({
            tag: marked,
            successor: successorOf(value, marked, key)
          })
        }).emit(
          TagsInputEvents.Changed({
            value: value.filter((tag) => tag !== marked)
          })
        )
    }

    return TagsInputMessage.match(message, {
      TypedDraft: ({ draft }) =>
        draft.includes(",") && !isEdit($.model.draft, draft)
          ? add(draft)
          : $.evolve({
            draft: () => draft,
            mark: () => null,
            note: () => ""
          }),
      PressedEnter: () => add($.model.draft),
      PressedKey: ({ key }) => press(key),
      LeftField: () => $.evolve({ mark: () => null }),
      ClickedRemove: ({ tag }) =>
        $.evolve({ mark: () => null, note: () => "" })
          .emit(
            TagsInputEvents.Changed({
              value: value.filter((other) => other !== tag)
            })
          )
          .run(HtmlCommand.focus(Field, () => Component.noop)),
      ClickedClear: () =>
        $.set({ draft: "", mark: null, note: "" })
          .emit(TagsInputEvents.Changed({ value: [] }))
          .run(HtmlCommand.focus(Field, () => Component.noop))
    })
  },
  view: (h, model) => {
    const { disabled = false, label, placeholder, value } = h.props
    const { draft, note } = model
    const marked = markedIn(value, model.mark)

    return h.div.class(cn("flex w-full flex-col gap-2", h.props.class))
      .children(
        h.div
          .class(
            "border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 has-disabled:bg-input/50 dark:has-disabled:bg-input/80 flex min-h-8 w-full items-center gap-1 rounded-lg border py-1 ps-1 pe-1 text-sm transition-colors focus-within:ring-3 has-disabled:opacity-50"
          )
          .attrs({ role: "group", "aria-label": label })
          .children(
            h.div.class("flex min-w-0 flex-1 flex-wrap items-center gap-1")
              .children(
                ...value.map((tag) =>
                  h.span.key(tag)
                    .class(
                      cn(
                        "bg-muted text-foreground flex h-6 max-w-full min-w-0 items-center gap-0.5 rounded-md ps-2 pe-0.5 text-xs font-medium",
                        tag === marked && "ring-ring ring-2"
                      )
                    )
                    .attr("data-slot", "tag")
                    .children(
                      h.span.class("truncate").children(tag),
                      h.button
                        .class(
                          "text-muted-foreground hover:text-foreground focus-visible:ring-ring relative after:absolute after:-inset-0.5 grid size-5 shrink-0 place-items-center rounded-sm outline-none focus-visible:ring-2 [&_svg]:size-3"
                        )
                        .attrs({
                          type: "button",
                          "aria-label": `Remove ${tag}`
                        })
                        .disabled(disabled)
                        .on("click", TagsInputMessage.ClickedRemove({ tag }))
                        .children(Icon(h, XIcon))
                    )
                ),
                h.input.key("field")
                  .ref(Field)
                  .class(
                    "placeholder:text-muted-foreground h-6 min-w-16 flex-1 bg-transparent px-1.5 text-base outline-none md:text-sm"
                  )
                  .attrs({
                    "aria-label": label,
                    "aria-describedby": h.id("note"),
                    placeholder: value.length === 0 ? placeholder : undefined,
                    autocomplete: "off"
                  })
                  .disabled(disabled)
                  .value(draft)
                  .on(
                    "input",
                    (event) =>
                      TagsInputMessage.TypedDraft({ draft: event.value })
                  )
                  .on(
                    "keydown",
                    ({ composing, key }) => {
                      if (composing) {
                        return undefined
                      }

                      if (key === "Enter") {
                        return TagsInputMessage.PressedEnter()
                      }

                      // The other keys edit the text while there is some.
                      return draft === "" && keys.has(key) &&
                          (key !== "Escape" || marked !== null)
                        ? TagsInputMessage.PressedKey({ key })
                        : undefined
                    },
                    { preventDefault: true }
                  )
                  .on("blur", TagsInputMessage.LeftField())
              ),
            value.length > 0 && !disabled &&
              h.button.key("clear")
                .class(
                  "text-muted-foreground hover:text-foreground focus-visible:ring-ring grid size-6 shrink-0 place-items-center rounded-md outline-none focus-visible:ring-2 [&_svg]:size-4"
                )
                .attrs({ type: "button", "aria-label": `Clear ${label}` })
                .on("click", TagsInputMessage.ClickedClear())
                .children(Icon(h, XIcon))
          ),
        h.p.class("text-muted-foreground min-h-5 text-sm")
          .attrs({ id: h.id("note"), role: "status" })
          .children(
            marked === null ? note : `${marked} is marked. Delete removes it.`
          )
      )
  }
})
