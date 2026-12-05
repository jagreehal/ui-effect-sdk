import { Icon } from "#site/lib/icon"
import { CheckIcon, ChevronDownIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue
} from "ui-effect-sdk/select"

export const entries = ["select", "field"]

const Role = Schema.NullOr(
  Schema.Literals(["viewer", "commenter", "editor", "admin"])
)

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "commenter", label: "Commenter" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" }
]

const Message = UiSchema.TaggedEnum({
  ChoseRole: { role: Role, source: Schema.String }
})

export const Demo = Html.component({
  name: "SelectDemo",
  model: Schema.Struct({ role: Role, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ role: null, source: "none yet" }),
  update: {
    ChoseRole: ($, { role, source }) =>
      $.evolve({ role: () => role, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("Role"),
        Select(h)
          .attr("placeholder", "Select a role")
          .pipe(
            Select.value(
              Role,
              model.role,
              (role, { source }) => Message.ChoseRole({ role, source })
            )
          )
          .children(
            SelectTrigger(h)(
              h.button.attr("type", "button").children(
                SelectValue(h),
                Icon(h, ChevronDownIcon)
              )
            ),
            SelectContent(h)(
              ...roles.map((role) =>
                SelectItem(h).attr("value", role.value).children(
                  role.label,
                  SelectItemIndicator(h)(Icon(h, CheckIcon))
                )
              )
            )
          )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.role ?? "no role"}, last change from ${model.source}`
      )
    )
})
