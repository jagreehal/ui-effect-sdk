// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/popover" and import "@ui-sdk/web/command"
import { Microphone, MicSelector } from "@/registry/new-york/ui/mic-selector"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const MicSelectorDemoMessage = UiSchema.TaggedEnum({
  ChoseMicrophone: { microphone: Microphone }
})

export const MicSelectorDemo = Html.component({
  name: "MicSelectorDemo",
  model: Schema.Struct({ microphone: Schema.NullOr(Microphone) }),
  message: MicSelectorDemoMessage
}).make({
  init: () => ({ microphone: null }),
  update: {
    ChoseMicrophone: ($, { microphone }) =>
      $.evolve({ microphone: () => microphone })
  },
  view: (h, model) =>
    h.div.class("flex max-w-full flex-col items-center gap-3").children(
      MicSelector(h, {
        props: { value: model.microphone?.deviceId ?? null },
        onEmit: {
          Chose: ({ microphone }) =>
            MicSelectorDemoMessage.ChoseMicrophone({ microphone })
        }
      }),
      h.output.class("text-muted-foreground text-center text-sm").children(
        model.microphone === null
          ? "Nothing is recorded: this only picks one."
          : `Recordings will use ${model.microphone.label}.`
      )
    )
})
