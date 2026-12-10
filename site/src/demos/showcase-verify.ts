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

export const entries = ["otp-input", "field"]

const LENGTH = 6

const CODE = "424242"

const Message = UiSchema.TaggedEnum({
  TypedCode: { code: Schema.String }
})

const status = (code: string) => {
  if (code.length < LENGTH) {
    const left = LENGTH - code.length

    return `${left} ${left === 1 ? "digit" : "digits"} to go`
  }

  return code === CODE ? "Verified" : "That code is wrong. Try 424242."
}

export const Demo = Html.component({
  name: "ShowcaseVerify",
  model: Schema.Struct({ code: Schema.String }),
  message: Message
}).make({
  init: () => ({ code: "" }),
  update: {
    // Refused: only digits reach the Model.
    TypedCode: ($, { code }) =>
      /^\d*$/.test(code) ? $.evolve({ code: () => code }) : $.model
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Verify it's you"),
        h.p.class("text-muted-foreground text-sm").children(
          "Your update keeps digits only, so letters never reach the Model."
        )
      ),
      Field(h)(
        FieldLabel(h)("Verification code"),
        OtpInput(h)
          .attr("max-length", String(LENGTH))
          .pipe(
            OtpInput.value(model.code, (code) => Message.TypedCode({ code }))
          )
          .children(
            OtpInputGroup(h)(OtpInputSlot(h), OtpInputSlot(h), OtpInputSlot(h)),
            OtpInputSeparator(h)(Icon(h, MinusIcon)),
            OtpInputGroup(h)(OtpInputSlot(h), OtpInputSlot(h), OtpInputSlot(h))
          ),
        FieldDescription(h)("Sent to dana@acme.com. The code is 424242.")
      ),
      h.output.attr("data-slot", "output").children(status(model.code))
    )
})
