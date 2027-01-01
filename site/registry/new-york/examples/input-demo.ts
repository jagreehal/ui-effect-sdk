// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/input" and import "@ui-sdk/web/field"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel
} from "@/registry/new-york/ui/field"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 12

const InputDemoMessage = UiSchema.TaggedEnum({
  TypedHandle: { handle: Schema.String }
})

export const InputDemo = Html.component({
  name: "InputDemo",
  model: Schema.Struct({ handle: Schema.String, note: Schema.String }),
  message: InputDemoMessage
}).make({
  init: () => ({ handle: "", note: "" }),
  update: {
    TypedHandle: ($, { handle }) => {
      const tidy = handle.toLowerCase().replaceAll(/[^a-z0-9]/g, "")

      // Refused: the last text stays.
      if (tidy.length > LIMIT) {
        return $.evolve({ note: () => `${LIMIT} characters is the most.` })
      }

      return $.evolve({
        handle: () => tidy,
        note: () => tidy === handle ? "" : "Tidied to small letters and digits."
      })
    }
  },
  view: (h, model) =>
    FieldGroup(h, { class: "max-w-xs" }).children(
      Field(h).children(
        FieldLabel(h).children("Handle"),
        Input.text(h, {
          input: InputControl(h).attrs({
            placeholder: "nightowl",
            autocomplete: "off"
          }),
          value: model.handle,
          onChange: (handle) => InputDemoMessage.TypedHandle({ handle })
        }),
        FieldDescription(h).children(
          `Letters and digits, up to ${LIMIT}.`
        ),
        h.output.class("text-sm").children(
          model.handle === ""
            ? "No handle yet. "
            : `You are @${model.handle}. `,
          model.note
        )
      ),
      Field(h).attr("disabled", "").children(
        FieldLabel(h).children("Workspace"),
        Input.text(h, {
          input: InputControl(h),
          value: "harbour-studio",
          onChange: () => undefined
        }),
        FieldDescription(h).children("Set by your administrator.")
      )
    )
})
