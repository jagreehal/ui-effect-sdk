// Register the elements once, at your app's entry point: import "@ui-sdk/web/accordion"
import {
  TypeTable,
  TypeTableElement,
  TypeTableItem
} from "@/registry/new-york/ui/type-table"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TypeTableDemoMessage = UiSchema.TaggedEnum({
  ToggledRows: { open: Schema.Array(Schema.String) }
})

export const TypeTableDemo = Html.component({
  name: "TypeTableDemo",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: TypeTableDemoMessage
}).make({
  init: () => ({ open: ["zoom"] }),
  update: { ToggledRows: ($, { open }) => $.evolve({ open: () => open }) },
  view: (h, model) =>
    h.div.class("flex w-full max-w-2xl flex-col gap-3").children(
      TypeTable(h)
        .pipe(
          TypeTableElement.value(
            model.open,
            (open) => TypeTableDemoMessage.ToggledRows({ open })
          )
        )
        .children(
          TypeTableItem(h, { name: "center", type: "Coordinates" }).children(
            "The point in the middle of the map."
          ),
          TypeTableItem(h, {
            name: "zoom",
            type: "number",
            optional: true,
            defaultValue: "12"
          }).children("How close the map starts, from 1 to 20."),
          TypeTableItem(h, {
            name: "onMove",
            type: "(center: Coordinates, zoom: number) => void",
            optional: true,
            parameters: { center: "Coordinates", zoom: "number" }
          }).children(
            "Runs when someone lets go of the map after dragging it."
          ),
          TypeTableItem(h, {
            name: "layer",
            type: "\"streets\" | \"terrain\" | \"satellite\"",
            optional: true,
            defaultValue: "\"streets\""
          }).children("What the map draws."),
          TypeTableItem(h, {
            name: "scale",
            type: "number",
            optional: true,
            deprecated: true
          }).children("Use zoom, which means the same on every screen."),
          TypeTableItem(h, {
            name: "tilt",
            type: "number",
            optional: true,
            disabled: true
          }).children("Only on maps drawn in 3D.")
        ),
      h.output.class("text-muted-foreground px-1 text-sm").children(
        model.open.length === 0
          ? "Every row is shut."
          : `Open: ${model.open.join(", ")}.`
      )
    )
})
