import {
  AudioPlayer,
  AudioPlayerBar,
  AudioPlayerError,
  AudioPlayerMute,
  AudioPlayerPlay,
  AudioPlayerSeek,
  AudioPlayerSkip,
  AudioPlayerTime,
  AudioPlayerVolume
} from "@/registry/new-york/ui/audio-player"
import { Effect, Schema } from "effect"
import { Component, Mount } from "effect/ui"
import { Html } from "effect/ui/html"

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
        const notes = [262, 330, 392, 523, 440, 523, 392, 330, 294, 330, 262]
        const url = URL.createObjectURL(tune(notes, 1.5))
        audio.src = url

        return url
      }),
      (url) => Effect.sync(() => URL.revokeObjectURL(url))
    ).pipe(Effect.as(Component.noop))
)

export const AudioPlayerDemo = Html.component({
  name: "AudioPlayerDemo",
  model: Schema.Struct({}),
  message: Component.Noop
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    AudioPlayer(h, {
      props: { label: "Doorbell tune" },
      view: (player) =>
        h.div.class("flex w-full max-w-md flex-col gap-2").children(
          h.p.class("text-sm font-medium").children("Doorbell tune"),
          AudioPlayerBar(h, player).children(
            h.audio.onMount(LoadTune()),
            AudioPlayerPlay(h, player),
            AudioPlayerSkip(h, player, {
              seconds: -10,
              class: "max-sm:hidden"
            }),
            AudioPlayerSkip(h, player, { seconds: 10, class: "max-sm:hidden" }),
            AudioPlayerTime(h, player),
            AudioPlayerSeek(h, player),
            AudioPlayerTime(h, player, { show: "duration" }),
            AudioPlayerMute(h, player),
            AudioPlayerVolume(h, player, { class: "max-sm:hidden" })
          ),
          AudioPlayerError(h, player)
        )
    })
})
