// Register the elements once, at your app's entry point: import "@ui-sdk/web/toggle"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon
} from "@/registry/new-york/lib/icons"
import { StrikethroughIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import {
  ToggleGroup,
  ToggleGroupElement,
  ToggleGroupItem
} from "@/registry/new-york/ui/toggle-group"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const marks = [
  { value: "bold", label: "Bold", icon: BoldIcon },
  { value: "italic", label: "Italic", icon: ItalicIcon },
  { value: "underline", label: "Underline", icon: UnderlineIcon },
  { value: "strike", label: "Strikethrough", icon: StrikethroughIcon }
]

const sides = [
  { value: "left", label: "Left", icon: AlignLeftIcon },
  { value: "center", label: "Center", icon: AlignCenterIcon },
  { value: "right", label: "Right", icon: AlignRightIcon }
]

const ToggleGroupDemoMessage = UiSchema.TaggedEnum({
  ChoseMarks: { chosen: Schema.Array(Schema.String) },
  ChoseSide: { side: Schema.Array(Schema.String) }
})

export const ToggleGroupDemo = Html.component({
  name: "ToggleGroupDemo",
  model: Schema.Struct({
    marks: Schema.Array(Schema.String),
    side: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: ToggleGroupDemoMessage
}).make({
  init: () => ({
    marks: ["bold"],
    side: ["left"],
    note: "Pick how the line looks."
  }),
  update: {
    ChoseMarks: ($, { chosen }) => {
      // One line at a time: the newer of underline and strikethrough stays.
      const older = $.model.marks.includes("underline") ? "underline" : "strike"

      return chosen.includes("underline") && chosen.includes("strike")
        ? $.evolve({
          marks: () => chosen.filter((mark) => mark !== older),
          note: () => "Underline and strikethrough don't mix, so one gave way."
        })
        : $.evolve({
          marks: () => chosen,
          note: () => chosen.length === 0 ? "Plain." : `${chosen.join(", ")}.`
        })
    },
    ChoseSide: ($, { side }) =>
      $.evolve({ side: () => side, note: () => `Aligned ${side.join()}.` })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xs flex-col gap-4").children(
      h.div.class("flex flex-wrap justify-between gap-2").children(
        ToggleGroup(h).attrs({ "aria-label": "Style", multiple: "" }).pipe(
          ToggleGroupElement.value(
            model.marks,
            (chosen) => ToggleGroupDemoMessage.ChoseMarks({ chosen })
          )
        ).children(
          ...marks.map(({ icon, label, value }) =>
            ToggleGroupItem(h, { value, variant: "outline", class: "px-2" })
              .attr("aria-label", label)
              .children(Icon(h, icon))
          )
        ),
        ToggleGroup(h, { joined: true })
          .attrs({ "aria-label": "Alignment", deselectable: "false" })
          .pipe(
            ToggleGroupElement.value(
              model.side,
              (side) => ToggleGroupDemoMessage.ChoseSide({ side })
            )
          )
          .children(
            ...sides.map(({ icon, label, value }) =>
              ToggleGroupItem(h, { value, variant: "outline", class: "px-2" })
                .attr("aria-label", label)
                .children(Icon(h, icon))
            )
          )
      ),
      h.p.class(
        cn(
          "rounded-lg border p-3 text-sm",
          model.marks.includes("bold") && "font-bold",
          model.marks.includes("italic") && "italic",
          model.marks.includes("underline") && "underline",
          model.marks.includes("strike") && "line-through",
          model.side.includes("center") && "text-center",
          model.side.includes("right") && "text-right"
        )
      ).children("The ferry leaves at dusk."),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
