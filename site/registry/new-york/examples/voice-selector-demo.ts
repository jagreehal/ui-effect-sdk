// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/dialog" and import "@ui-sdk/web/command"
import type { Voice } from "@/registry/new-york/ui/voice-selector"
import { VoiceSelector } from "@/registry/new-york/ui/voice-selector"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

interface DemoVoice {
  readonly voice: typeof Voice.Type
  readonly pitch: number
  readonly rate: number
}

const voices: ReadonlyArray<DemoVoice> = [
  {
    voice: {
      id: "wren",
      name: "Wren",
      description: "Bright, quick and cheerful",
      traits: ["Irish", "Young"]
    },
    pitch: 1.5,
    rate: 1.15
  },
  {
    voice: {
      id: "bramble",
      name: "Bramble",
      description: "Low and unhurried",
      traits: ["Scottish", "Older"]
    },
    pitch: 0.5,
    rate: 0.85
  },
  {
    voice: {
      id: "sorrel",
      name: "Sorrel",
      description: "Even, for long reading",
      traits: ["Welsh", "Middle-aged"]
    },
    pitch: 1,
    rate: 1
  },
  {
    voice: {
      id: "teasel",
      name: "Teasel",
      description: "Crisp, for instructions",
      traits: ["English", "Young"]
    },
    pitch: 1.2,
    rate: 1.05
  }
]

const VoiceSelectorDemoMessage = UiSchema.TaggedEnum({
  ChoseVoice: { id: Schema.String },
  ToggledSample: { id: Schema.String },
  ClosedVoices: {},
  FinishedSample: {},
  FailedSample: {}
})

// Your own voices have a recorded sample each. The demo speaks one line
// through the browser's speech synthesis, at each voice's pitch and pace.
const SpeakSample = Command.make(
  "SpeakSample",
  { args: { id: Schema.String }, mode: "switch" },
  ({ id }) =>
    Effect.callback<
      | ReturnType<typeof VoiceSelectorDemoMessage.FinishedSample>
      | ReturnType<typeof VoiceSelectorDemoMessage.FailedSample>
    >((resume) => {
      const sample = voices.find(({ voice }) => voice.id === id)

      if (sample === undefined || !("speechSynthesis" in globalThis)) {
        resume(Effect.succeed(VoiceSelectorDemoMessage.FailedSample()))

        return
      }

      const line = new SpeechSynthesisUtterance(
        `Hello, I'm ${sample.voice.name}. This is how I sound.`
      )

      line.pitch = sample.pitch
      line.rate = sample.rate
      line.addEventListener(
        "end",
        () => resume(Effect.succeed(VoiceSelectorDemoMessage.FinishedSample()))
      )
      line.addEventListener(
        "error",
        () => resume(Effect.succeed(VoiceSelectorDemoMessage.FailedSample()))
      )
      speechSynthesis.speak(line)

      return Effect.sync(() => speechSynthesis.cancel())
    })
)

const nameOf = (id: string) =>
  voices.find(({ voice }) => voice.id === id)?.voice.name ?? id

export const VoiceSelectorDemo = Html.component({
  name: "VoiceSelectorDemo",
  model: Schema.Struct({
    voice: Schema.NullOr(Schema.String),
    playing: Schema.NullOr(Schema.String),
    note: Schema.String
  }),
  message: VoiceSelectorDemoMessage
}).make({
  init: () => ({
    voice: null,
    playing: null,
    note: "Replies are read in the default voice."
  }),
  update: {
    ChoseVoice: ($, { id }) =>
      $.evolve({
        voice: () => id,
        note: () => `${nameOf(id)} will read your replies.`
      }),
    ToggledSample: ($, { id }) =>
      $.model.playing === id
        ? $.evolve({ playing: () => null }).run(Command.interrupt(SpeakSample))
        : $.evolve({ playing: () => id }).run(SpeakSample.make({ id })),
    ClosedVoices: ($) =>
      $.evolve({ playing: () => null }).run(Command.interrupt(SpeakSample)),
    FinishedSample: ($) => $.evolve({ playing: () => null }),
    FailedSample: ($) =>
      $.evolve({
        playing: () => null,
        note: () => "This browser couldn't speak the sample."
      })
  },
  view: (h, model) =>
    h.div.class("flex max-w-full flex-col items-center gap-3").children(
      VoiceSelector(h, {
        props: {
          voices: voices.map(({ voice }) => voice),
          value: model.voice,
          playing: model.playing
        },
        onEmit: {
          Chose: ({ id }) => VoiceSelectorDemoMessage.ChoseVoice({ id }),
          ToggledSample: ({ id }) =>
            VoiceSelectorDemoMessage.ToggledSample({ id }),
          Closed: () => VoiceSelectorDemoMessage.ClosedVoices()
        }
      }),
      h.output.class("text-muted-foreground text-center text-sm").children(
        model.note
      )
    )
})
