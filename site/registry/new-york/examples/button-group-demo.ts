// Register the elements once, at your app's entry point: import "@ui-sdk/web/menu"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  ArrowLeftIcon,
  MoreHorizontalIcon
} from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  ButtonGroup,
  ButtonGroupRow
} from "@/registry/new-york/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/registry/new-york/ui/dropdown-menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ButtonGroupDemoMessage = UiSchema.TaggedEnum({
  ClickedBack: {},
  MovedLetter: { place: Schema.String }
})

export const ButtonGroupDemo = Html.component({
  name: "ButtonGroupDemo",
  // Where the letter has been. The last place is where it is.
  model: Schema.Struct({
    places: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: ButtonGroupDemoMessage
}).make({
  init: () => ({ places: ["Inbox"], note: "" }),
  update: {
    ClickedBack: ($) =>
      $.model.places.length === 1
        ? $.evolve({ note: () => "Nothing to undo." })
        : $.evolve({
          places: (places) => places.slice(0, -1),
          note: () => "Moved back."
        }),
    // Refused: moving it to where it already is would leave a step to undo.
    MovedLetter: ($, { place }) =>
      $.model.places.at(-1) === place
        ? $.evolve({ note: () => "It's already there." })
        : $.evolve({
          places: (places) => [...places, place],
          note: () => ""
        })
  },
  view: (h, model) => {
    const move = (label: string, place: string) =>
      Button(h, { variant: "outline" })
        .on("click", ButtonGroupDemoMessage.MovedLetter({ place }))
        .children(label)

    return h.div.class("flex flex-col items-center gap-4").children(
      ButtonGroupRow(h, { class: "justify-center" }).children(
        ButtonGroup(h).attr("aria-label", "History").children(
          Button(h, { variant: "outline", size: "icon" })
            .attr("aria-label", "Move back")
            .on("click", ButtonGroupDemoMessage.ClickedBack())
            .children(Icon(h, ArrowLeftIcon, { class: "rtl:rotate-180" }))
        ),
        ButtonGroup(h).attr("aria-label", "Clear away").children(
          move("Archive", "Archive"),
          move("Report", "Spam")
        ),
        ButtonGroup(h).attr("aria-label", "Later").children(
          move("Snooze", "Snoozed"),
          DropdownMenu(h)
            .on(
              "action",
              ({ value }) =>
                ButtonGroupDemoMessage.MovedLetter({ place: value })
            )
            .children(
              DropdownMenuTrigger(h)(
                Button(h, { variant: "outline", size: "icon" })
                  .attr("aria-label", "More places")
                  .children(Icon(h, MoreHorizontalIcon))
              ),
              DropdownMenuContent(h).attr("align", "end").children(
                ...["Inbox", "Receipts", "Travel"].map((place) =>
                  DropdownMenuItem(h).attr("value", place).children(
                    `Move to ${place}`
                  )
                )
              )
            )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(
        `The letter is in ${model.places.at(-1) ?? ""}. ${model.note}`
      )
    )
  }
})
