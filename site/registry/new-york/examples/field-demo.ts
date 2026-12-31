// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/field"
// import "@ui-sdk/web/input"
// import "@ui-sdk/web/select"
// import "@ui-sdk/web/switch"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet
} from "@/registry/new-york/ui/field"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/registry/new-york/ui/select"
import { Switch, SwitchElement } from "@/registry/new-york/ui/switch"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const taken = new Set(["atlas", "comet"])

const Region = Schema.Literals(["Dublin", "Osaka", "Oregon"])

const FieldDemoMessage = UiSchema.TaggedEnum({
  TypedName: { name: Schema.String },
  ChoseRegion: { region: Region },
  ToggledBackups: { on: Schema.Boolean }
})

/** Why a name can't be used, or `null` when it can. */
const problem = (name: string): string | null => {
  if (/[^a-z0-9-]/.test(name)) {
    return "Use small letters, digits and dashes only."
  }

  return taken.has(name) ? `${name} is taken. Try ${name}-2.` : null
}

export const FieldDemo = Html.component({
  name: "FieldDemo",
  model: Schema.Struct({
    name: Schema.String,
    region: Region,
    backups: Schema.Boolean
  }),
  message: FieldDemoMessage
}).make({
  init: () => ({ name: "", region: "Dublin", backups: true }),
  update: {
    TypedName: ($, { name }) => $.evolve({ name: () => name }),
    ChoseRegion: ($, { region }) => $.evolve({ region: () => region }),
    ToggledBackups: ($, { on }) => $.evolve({ backups: () => on })
  },
  view: (h, model) => {
    const error = problem(model.name)

    return FieldSet(h, { class: "max-w-sm" }).children(
      FieldLegend(h).children("New project"),
      FieldGroup(h).children(
        Field(h).attr("invalid", error === null ? undefined : "").children(
          FieldLabel(h).children("Name"),
          Input.text(h, {
            input: InputControl(h).attrs({
              placeholder: "lighthouse",
              autocomplete: "off"
            }),
            value: model.name,
            onChange: (name) => FieldDemoMessage.TypedName({ name })
          }),
          FieldDescription(h).children(
            "Part of its address. atlas and comet are taken."
          ),
          error === null ? null : FieldError(h).key("error").children(error)
        ),
        Field(h, { orientation: "responsive" }).children(
          FieldContent(h).children(
            FieldLabel(h).children("Region"),
            FieldDescription(h).children("Where its data is kept.")
          ),
          Select(h)
            .pipe(
              Select.value(
                Region,
                model.region,
                (region) => FieldDemoMessage.ChoseRegion({ region })
              )
            )
            .children(
              SelectTrigger(h, { class: "min-w-28" }).children(SelectValue(h)),
              SelectContent(h).children(
                ...Region.literals.map((region) =>
                  SelectItem(h).attr("value", region).children(region)
                )
              )
            )
        ),
        Field(h, { orientation: "horizontal" }).children(
          FieldLabel(h, { class: "flex-1" }).children("Daily backups"),
          Switch(h).pipe(
            SwitchElement.checked(
              model.backups,
              (on) => FieldDemoMessage.ToggledBackups({ on })
            )
          )
        ),
        h.output.class("text-muted-foreground text-sm").children(
          model.name === "" || error !== null
            ? "Give it a name that's free."
            : `${model.name} in ${model.region}, ${
              model.backups ? "backed up daily" : "no backups"
            }.`
        )
      )
    )
  }
})
