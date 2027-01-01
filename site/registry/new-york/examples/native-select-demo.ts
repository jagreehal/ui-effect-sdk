import { Label } from "@/registry/new-york/ui/label"
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption
} from "@/registry/new-york/ui/native-select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const groups = [
  { label: "Open", options: ["To do", "In progress", "Blocked"] },
  { label: "Closed", options: ["Done", "Dropped"] }
]

const NativeSelectDemoMessage = UiSchema.TaggedEnum({
  ChoseStatus: { status: Schema.String }
})

export const NativeSelectDemo = Html.component({
  name: "NativeSelectDemo",
  model: Schema.Struct({ status: Schema.String, note: Schema.String }),
  message: NativeSelectDemoMessage
}).make({
  init: () => ({ status: "", note: "No status yet." }),
  update: {
    ChoseStatus: ($, { status }) =>
      // Refused: something has to unblock the task first.
      $.model.status === "Blocked" && status === "Done"
        ? $.evolve({
          note: () => "Blocked work can't be done. Unblock it first."
        })
        : $.evolve({
          status: () => status,
          note: () => status === "" ? "No status yet." : `Now ${status}.`
        })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-48 flex-col gap-2").children(
      Label(h).attr("for", "native-select-demo").children("Task status"),
      NativeSelect(h, { class: "w-full" })
        .attr("id", "native-select-demo")
        .value(model.status)
        .on(
          "change",
          ({ value }) => NativeSelectDemoMessage.ChoseStatus({ status: value })
        )
        .children(
          NativeSelectOption(h).attr("value", "").children("Pick a status"),
          ...groups.map(({ label, options }) =>
            NativeSelectOptGroup(h).attr("label", label).children(
              ...options.map((option) =>
                NativeSelectOption(h).attr("value", option).children(option)
              )
            )
          )
        ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
