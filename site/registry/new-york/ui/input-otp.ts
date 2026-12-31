// MIT License, Copyright (c) 2026 Shadcn Labs.
import { Icon } from "@/registry/new-york/lib/icon"
import { MinusIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"
import {
  OtpInput,
  OtpInputGroup,
  OtpInputSeparator,
  OtpInputSlot
} from "ui-effect-sdk/otp-input"

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * One field drawn as a box per character, left to right in every language:
 * `InputOTP(h).attr("max-length", "4").pipe(OtpInput.value(model.pin, (pin) => Message.TypedPin({ pin }))).children(InputOTPGroup(h).children(InputOTPSlot(h), InputOTPSlot(h), InputOTPSlot(h), InputOTPSlot(h)))`.
 * Register its elements once: `import "@ui-sdk/web/otp-input"`.
 */
export const InputOTP = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  OtpInput(h).class(
    cn(
      "group/otp flex w-fit items-center gap-2 data-disabled:opacity-50",
      options.class
    )
  ).attr("dir", "ltr")

/** A run of joined slots. */
export const InputOTPGroup = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  OtpInputGroup(h).class(cn("flex items-center", options.class))

/** One character's box. Its place among the slots says which. */
export const InputOTPSlot = <Msg>(h: Html.H<Msg>, options: ClassOption = {}) =>
  OtpInputSlot(h).class(
    cn(
      "border-input dark:bg-input/30 data-active:border-ring data-active:ring-ring/50 group-has-aria-invalid/otp:border-destructive data-active:group-has-aria-invalid/otp:ring-destructive/20 dark:data-active:group-has-aria-invalid/otp:ring-destructive/40 data-fake-caret:after:bg-foreground relative flex size-8 items-center justify-center border-y border-e text-sm tabular-nums transition-colors outline-none first:rounded-s-lg first:border-s last:rounded-e-lg data-active:z-10 data-active:ring-3 data-fake-caret:after:h-4 data-fake-caret:after:w-px data-fake-caret:after:animate-[input-otp-caret_1s_step-end_infinite] data-fake-caret:after:content-[''] motion-reduce:data-fake-caret:after:animate-none",
      options.class
    )
  )

/** A dash between two groups. It isn't part of the code. */
export const InputOTPSeparator = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  OtpInputSeparator(h).class(
    cn("text-muted-foreground flex items-center [&_svg]:size-4", options.class)
  ).children(Icon(h, MinusIcon))

/** The binding: `OtpInput.value` ties the code to the Model. */
export { OtpInput }
