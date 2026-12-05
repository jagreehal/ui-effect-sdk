import { Icon } from "#site/lib/icon"
import { BoldIcon, ItalicIcon, LinkIcon, UnderlineIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Toggle, ToggleGroup, ToggleIcon } from "ui-effect-sdk/toggle"
import { Toolbar, ToolbarButton, ToolbarSeparator } from "ui-effect-sdk/toolbar"

export const entries = ["toolbar", "toggle"]

const styles = [
  { value: "bold", label: "Bold", icon: BoldIcon },
  { value: "italic", label: "Italic", icon: ItalicIcon },
  { value: "underline", label: "Underline", icon: UnderlineIcon }
]

const Message = UiSchema.TaggedEnum({
  ChangedStyles: { styles: Schema.Array(Schema.String), source: Schema.String },
  InsertedLink: {}
})

export const Demo = Html.component({
  name: "ToolbarDemo",
  model: Schema.Struct({
    styles: Schema.Array(Schema.String),
    links: Schema.Number,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ styles: ["bold"], links: 0, source: "none yet" }),
  update: {
    ChangedStyles: ($, { styles, source }) =>
      $.evolve({ styles: () => styles, source: () => source }),
    InsertedLink: ($) => $.evolve({ links: (links) => links + 1 })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Toolbar(h).attr("aria-label", "Formatting").children(
        ToggleGroup(h)
          .attr("aria-label", "Text style")
          .prop("multiple", true)
          .pipe(
            ToggleGroup.value(
              model.styles,
              (styles, { source }) => Message.ChangedStyles({ styles, source })
            )
          )
          .children(
            ...styles.map((style) =>
              Toggle(h).key(style.value).attr("value", style.value).children(
                h.button
                  .attr("type", "button")
                  .attr("aria-label", style.label)
                  .children(ToggleIcon(h)(Icon(h, style.icon)))
              )
            )
          ),
        ToolbarSeparator(h),
        ToolbarButton(h)(
          h.button
            .attr("type", "button")
            .attr("aria-label", "Insert link")
            .on("click", Message.InsertedLink())
            .children(Icon(h, LinkIcon))
        )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: styles [${
          model.styles.join(", ")
        }], ${model.links} links, last change from ${model.source}`
      )
    )
})
