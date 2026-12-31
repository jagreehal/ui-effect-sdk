import {
  AudioPlayer,
  AudioPlayerBar,
  AudioPlayerPlay,
  AudioPlayerSeek,
  AudioPlayerTime,
  ControlMedia
} from "@/registry/new-york/ui/audio-player"
import { Transcription } from "@/registry/new-york/ui/transcription"
import { Effect, Schema } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const BEAT = 1.5

// What each note of the tune below does, in place of speech.
const segments = [
  "A low note opens.",
  "The tune climbs a step,",
  "then another,",
  "and rings out at the top.",
  "It dips for a moment,",
  "comes back up,",
  "and starts down again,",
  "slower and softer,",
  "until it's home."
].map((text, index) => ({
  text,
  startSecond: index * BEAT,
  endSecond: (index + 1) * BEAT
}))

const RATE = 8000

/** A WAV file of one plucked note after another, `beat` seconds each. */
const tune = (notes: ReadonlyArray<number>, beat: number): Blob => {
  const size = RATE * beat

  const samples = Uint8Array.from({ length: size * notes.length }, (_, at) => {
    const into = at % size
    const hertz = notes[Math.floor(at / size)] ?? 0
    const fade = Math.exp(-4 * into / size) * Math.min(1, into / 80)

    return 128 + 90 * fade * Math.sin(2 * Math.PI * hertz * into / RATE)
  })

  // The standard 44 byte header: mono, 8 bits a sample.
  const letters = new TextEncoder().encode(
    "RIFF____WAVEfmt ____________________data____"
  )

  const header = new DataView(letters.buffer)
  header.setUint32(4, 36 + samples.length, true)
  header.setUint32(16, 16, true)
  header.setUint16(20, 1, true)
  header.setUint16(22, 1, true)
  header.setUint32(24, RATE, true)
  header.setUint32(28, RATE, true)
  header.setUint16(32, 1, true)
  header.setUint16(34, 8, true)
  header.setUint32(40, samples.length, true)

  return new Blob([header, samples], { type: "audio/wav" })
}

// In your app this is `h.audio.attr("src", url)`. The demo has no file, so it makes one.
const LoadTune = Mount.make(
  "LoadTune",
  {},
  (audio: HTMLAudioElement) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const notes = [262, 330, 392, 523, 440, 523, 392, 330, 262]
        const url = URL.createObjectURL(tune(notes, BEAT))
        audio.src = url

        return url
      }),
      (url) => Effect.sync(() => URL.revokeObjectURL(url))
    ).pipe(Effect.as(Component.noop))
)

const Sound = Html.ref("TranscriptionDemo.sound", "audio")

const TranscriptionDemoMessage = UiSchema.TaggedEnum({
  PressedSegment: { time: Schema.Number }
})

export const TranscriptionDemo = Html.component({
  name: "TranscriptionDemo",
  model: Schema.Struct({}),
  message: TranscriptionDemoMessage
}).make({
  init: () => ({}),
  // The player's Model follows the audio, so moving the audio moves both.
  update: {
    PressedSegment: ($, { time }) =>
      $.run(ControlMedia.make({ ref: Sound, change: { seek: { to: time } } }))
  },
  view: (h) =>
    AudioPlayer(h, {
      props: { label: "Tune" },
      view: (player) =>
        h.div.class("bg-card w-full max-w-md rounded-xl border").children(
          AudioPlayerBar(h, player, {
            class: "rounded-none rounded-t-xl border-0 border-b"
          }).children(
            h.audio.ref(Sound).onMount(LoadTune()),
            AudioPlayerPlay(h, player),
            AudioPlayerSeek(h, player),
            AudioPlayerTime(h, player)
          ),
          Transcription(h, {
            props: {
              label: "Transcript",
              segments,
              time: player.time,
              class: "max-h-20 overflow-y-auto m-3"
            },
            onEmit: {
              Sought: ({ time }) =>
                TranscriptionDemoMessage.PressedSegment({ time })
            }
          })
        )
    })
})
