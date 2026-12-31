import {
  VideoPlayer,
  VideoPlayerBar,
  VideoPlayerCaptions,
  VideoPlayerError,
  VideoPlayerFrame,
  VideoPlayerMute,
  VideoPlayerPlay,
  VideoPlayerScreen,
  VideoPlayerSeek,
  VideoPlayerTime,
  VideoPlayerVolume
} from "@/registry/new-york/ui/video-player"
import { Effect, Schema } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const FRAMES = 150
const FPS = 30

const captions = `data:text/vtt,${
  encodeURIComponent(
    "WEBVTT\n\n00:00.000 --> 00:01.600\nThe sun comes up over the hills.\n\n00:01.600 --> 00:03.400\nIt's noon, and the boat is halfway.\n\n00:03.400 --> 00:05.500\nThe sun sets as the boat gets home.\n"
  )
}`

/** One frame of a boat's day, `at` from 0 to 1. */
const paint = (canvas: CanvasRenderingContext2D, at: number) => {
  const { height, width } = canvas.canvas
  const noon = Math.sin(at * Math.PI)

  canvas.fillStyle = `hsl(${215 - 190 * (1 - noon) ** 2} 70% ${
    30 + 40 * noon
  }%)`
  canvas.fillRect(0, 0, width, height)

  canvas.fillStyle = "#fde68a"
  canvas.beginPath()
  canvas.arc(width * (0.1 + 0.8 * at), height * (0.62 - 0.45 * noon), 28, 0, 7)
  canvas.fill()

  canvas.fillStyle = "#3f6250"
  canvas.beginPath()
  canvas.moveTo(0, height * 0.55)
  canvas.quadraticCurveTo(width * 0.25, height * 0.3, width * 0.5, height * 0.6)
  canvas.quadraticCurveTo(width * 0.8, height * 0.35, width, height * 0.5)
  canvas.lineTo(width, height)
  canvas.lineTo(0, height)
  canvas.fill()

  canvas.fillStyle = "#1e4e6b"
  canvas.fillRect(0, height * 0.65, width, height)

  const x = width * (0.85 - 0.7 * at)
  const y = height * 0.72 + 4 * Math.sin(at * 40)

  canvas.fillStyle = "#f8fafc"
  canvas.beginPath()
  canvas.moveTo(x, y - 60)
  canvas.lineTo(x + 34, y - 6)
  canvas.lineTo(x, y - 6)
  canvas.fill()
  canvas.fillStyle = "#b45309"
  canvas.beginPath()
  canvas.moveTo(x - 36, y)
  canvas.lineTo(x + 46, y)
  canvas.lineTo(x + 30, y + 18)
  canvas.lineTo(x - 24, y + 18)
  canvas.fill()
}

// In your app this is `.attr("src", url)`. The demo has no file, so it draws a
// clip and records it, which takes as long as the clip lasts.
const DrawClip = Mount.make(
  "DrawClip",
  {},
  (video: HTMLVideoElement) =>
    Effect.gen(function*() {
      const canvas = document.createElement("canvas")
      canvas.width = 640
      canvas.height = 360

      const context = canvas.getContext("2d")

      if (context === null || !("MediaRecorder" in globalThis)) {
        return "failed" as const
      }

      paint(context, 0.3)
      video.poster = canvas.toDataURL("image/jpeg")

      const stream = canvas.captureStream(FPS)
      const recorder = new MediaRecorder(stream)
      const parts: Array<Blob> = []
      recorder.ondataavailable = ({ data }) => parts.push(data)

      yield* Effect.acquireRelease(
        Effect.sync(() => recorder.start()),
        () =>
          Effect.sync(() => {
            for (const track of stream.getTracks()) {
              track.stop()
            }
          })
      )

      for (let frame = 0; frame <= FRAMES; frame++) {
        paint(context, frame / FRAMES)
        yield* Effect.sleep(1000 / FPS)
      }

      yield* Effect.callback<Event>((resume) => {
        recorder.onstop = (event) => resume(Effect.succeed(event))
        recorder.stop()
      })

      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const url = URL.createObjectURL(
            new Blob(parts, { type: recorder.mimeType })
          )

          video.src = url

          return url
        }),
        (url) => Effect.sync(() => URL.revokeObjectURL(url))
      )

      return "ready" as const
    })
)

const Clip = Schema.Literals(["drawing", "ready", "failed"])

const VideoPlayerDemoMessage = UiSchema.TaggedEnum({
  FinishedClip: { clip: Clip }
})

const notes = {
  drawing: "Drawing the clip in your browser. It takes five seconds.",
  ready: "Drawn in your browser, so there's no file to fetch and no sound.",
  failed: "This browser can't record a canvas, so there's no clip to play."
} as const

export const VideoPlayerDemo = Html.component({
  name: "VideoPlayerDemo",
  model: Schema.Struct({ clip: Clip }),
  message: VideoPlayerDemoMessage
}).make({
  init: () => ({ clip: "drawing" }),
  update: {
    FinishedClip: ($, { clip }) => $.evolve({ clip: () => clip })
  },
  view: (h, model) =>
    VideoPlayer(h, {
      props: { label: "A boat's day" },
      view: (player) =>
        h.div.class("flex w-full max-w-lg flex-col gap-2").children(
          VideoPlayerFrame(h, player).children(
            VideoPlayerScreen(h, player)
              .attr("aria-label", "A boat crosses a lake from dawn to dusk")
              // A recording carries no length, so the player works it out.
              .attr("data-recorded", "")
              .onMount(
                DrawClip().pipe(
                  Mount.map((clip) =>
                    VideoPlayerDemoMessage.FinishedClip({ clip })
                  )
                )
              )
              .children(
                h.track.attrs({
                  kind: "captions",
                  label: "English",
                  srclang: "en",
                  src: captions
                })
              ),
            VideoPlayerBar(h).children(
              VideoPlayerPlay(h, player),
              VideoPlayerTime(h, player),
              VideoPlayerSeek(h, player),
              VideoPlayerTime(h, player, { show: "duration" }),
              VideoPlayerCaptions(h, player),
              VideoPlayerMute(h, player),
              VideoPlayerVolume(h, player, { class: "max-sm:hidden" })
            )
          ),
          VideoPlayerError(h, player),
          h.output.class("text-muted-foreground text-sm").children(
            notes[model.clip]
          )
        )
    })
})
