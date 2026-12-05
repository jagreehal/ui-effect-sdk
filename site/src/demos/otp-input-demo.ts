import { Icon } from "#site/lib/icon"
import { MinusIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldDescription, FieldLabel } from "ui-effect-sdk/field"
import {
  OtpInput,
  OtpInputGroup,
  OtpInputSeparator,
  OtpInputSlot
} from "ui-effect-sdk/otp-input"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["otp-input", "field"]

const LENGTH = 6

const Message = UiSchema.TaggedEnum({
  TypedCode: { code: Schema.String, source: Schema.String }
})

export const Demo = Html.component({
  name: "OtpInputDemo",
  model: Schema.Struct({ code: Schema.String, source: Schema.String }),
  message: Message
}).make({
  init: () => ({ code: "", source: "none yet" }),
  update: {
    TypedCode: ($, { code, source }) =>
      $.evolve({ code: () => code, source: () => source })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Field(h)(
        FieldLabel(h)("Verification code"),
        OtpInput(h)
          .attr("max-length", String(LENGTH))
          .pipe(
            OtpInput.value(
              model.code,
              (code, { source }) => Message.TypedCode({ code, source })
            )
          )
          .children(
            OtpInputGroup(h)(OtpInputSlot(h), OtpInputSlot(h), OtpInputSlot(h)),
            OtpInputSeparator(h)(Icon(h, MinusIcon)),
            OtpInputGroup(h)(OtpInputSlot(h), OtpInputSlot(h), OtpInputSlot(h))
          ),
        FieldDescription(h)("Sent to dana@acme.com.")
      ),
      h.output.attr("data-slot", "output").children(
        `Model: "${model.code}" (${model.code.length} of ${LENGTH}), last change from ${model.source}`
      )
    )
})
