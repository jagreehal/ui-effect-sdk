// Register the elements once, at your app's entry point: import "@ui-sdk/web/collapsible"
import type { SchemaField } from "@/registry/new-york/ui/schema-display"
import {
  SchemaDisplay,
  SchemaDisplayDescription,
  SchemaDisplayHeader,
  SchemaDisplaySection
} from "@/registry/new-york/ui/schema-display"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const sections: ReadonlyArray<
  { readonly title: string; readonly fields: ReadonlyArray<SchemaField> }
> = [
  {
    title: "Parameters",
    fields: [
      {
        name: "marinaId",
        type: "string",
        in: "path",
        required: true,
        description: "The marina to book at"
      },
      {
        name: "hold",
        type: "boolean",
        in: "query",
        description: "Keep the berth for ten minutes, unpaid"
      },
      {
        name: "hold",
        type: "string",
        in: "header",
        description: "The id of an earlier hold to pay for"
      }
    ]
  },
  {
    title: "Request body",
    fields: [
      {
        name: "arrives",
        type: "date",
        required: true,
        description: "The first night"
      },
      {
        name: "boat",
        type: "object",
        required: true,
        description: "What needs the berth",
        fields: [
          { name: "name", type: "string", required: true },
          {
            name: "draught",
            type: "number",
            description: "Depth below the waterline, in metres"
          }
        ]
      }
    ]
  },
  {
    title: "Response",
    fields: [
      { name: "berth", type: "string", description: "Such as B12" },
      { name: "status", type: "\"held\" | \"paid\"" }
    ]
  }
]

const SchemaDisplayDemoMessage = UiSchema.TaggedEnum({
  ToggledPart: { id: Schema.String, open: Schema.Boolean }
})

export const SchemaDisplayDemo = Html.component({
  name: "SchemaDisplayDemo",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: SchemaDisplayDemoMessage
}).make({
  init: () => ({ open: ["Parameters", "Request body"] }),
  update: {
    ToggledPart: ($, { id, open }) =>
      $.evolve({
        open: (ids) => open ? [...ids, id] : ids.filter((other) => other !== id)
      })
  },
  view: (h, model) =>
    SchemaDisplay(h, { class: "max-w-2xl" }).children(
      SchemaDisplayHeader(h, {
        method: "POST",
        path: "/marinas/{marinaId}/bookings"
      }),
      SchemaDisplayDescription(h).children("Book a berth for one boat."),
      sections.map(({ fields, title }) =>
        SchemaDisplaySection(h, {
          title,
          fields,
          isOpen: (id) => model.open.includes(id),
          onToggle: (id, open) =>
            SchemaDisplayDemoMessage.ToggledPart({ id, open })
        }).key(title)
      )
    )
})
