// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/otp-input" and import "@ui-sdk/web/field"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel
} from "@/registry/new-york/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  OtpInput
} from "@/registry/new-york/ui/input-otp"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const CODE = "246810"

const TRIES = 3

const InputOtpDemoMessage = UiSchema.TaggedEnum({
  TypedCode: { code: Schema.String }
})

export const InputOtpDemo = Html.component({
  name: "InputOtpDemo",
  model: Schema.Struct({
    code: Schema.String,
    left: Schema.Number,
    state: Schema.Literals(["typing", "wrong", "open", "locked"])
  }),
  message: InputOtpDemoMessage
}).make({
  init: () => ({ code: "", left: TRIES, state: "typing" }),
  update: {
    TypedCode: ($, { code }) => {
      // Refused: an open door and a locked one stay as they are.
      if ($.model.state === "open" || $.model.state === "locked") {
        return $.model
      }

      // Safari reports a code it fills in twice. One code is one try.
      if (code === $.model.code) {
        return $.model
      }

      if (code.length < CODE.length) {
        return $.evolve({ code: () => code, state: () => "typing" })
      }

      if (code === CODE) {
        return $.evolve({ code: () => code, state: () => "open" })
      }

      // Refused: the code stays for another try, until the tries run out.
      return $.evolve({
        code: () => code,
        left: (left) => left - 1,
        state: () => $.model.left === 1 ? "locked" : "wrong"
      })
    }
  },
  view: (h, model) => {
    const refused = model.state === "wrong" || model.state === "locked"

    return Field(h, { class: "w-fit" })
      .attrs({
        invalid: refused ? "" : undefined,
        disabled: model.state === "open" ? "" : undefined
      })
      .children(
        FieldLabel(h).children("Door code"),
        InputOTP(h).attrs({
          "max-length": String(CODE.length),
          // Not disabled: a disabled field hides its error.
          "read-only": model.state === "locked" ? "" : undefined
        }).pipe(
          OtpInput.value(
            model.code,
            (code) => InputOtpDemoMessage.TypedCode({ code })
          )
        ).children(
          InputOTPGroup(h).children(
            InputOTPSlot(h),
            InputOTPSlot(h),
            InputOTPSlot(h)
          ),
          InputOTPSeparator(h),
          InputOTPGroup(h).children(
            InputOTPSlot(h),
            InputOTPSlot(h),
            InputOTPSlot(h)
          )
        ),
        FieldError(h).children(
          model.state === "locked"
            ? "Locked after 3 wrong codes."
            : `Wrong code. Tries left: ${model.left}.`
        ),
        FieldDescription(h).children(
          model.state === "open" ? "The door is open." : `Try ${CODE}.`
        )
      )
  }
})
