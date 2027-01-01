import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import { RotateCcwIcon, RotateCwIcon } from "@/registry/new-york/lib/icons"
import {
  PauseIcon,
  PlayIcon,
  Volume2Icon,
  VolumeXIcon
} from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Option, Queue, Schema, Stream } from "effect"
import { Command, Component, Mount, Renderer, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

/** What the browser last said about its `<audio>` or `<video>`. */
export const MediaState = Schema.Struct({
  playback: Schema.Literals(["paused", "playing", "failed"]),
  time: Schema.Number,
  /** `null` until the file's length is known, and for a live stream. */
  duration: Schema.NullOr(Schema.Number),
  volume: Schema.Number,
  muted: Schema.Boolean,
  captions: Schema.Literals(["none", "off", "on"])
})

const MediaChange = Schema.Struct({
  playing: Schema.optionalKey(Schema.Boolean),
  /** In seconds: `to` a place in the file, or `by` some from where it is now. */
  seek: Schema.optionalKey(
    Schema.Union([
      Schema.Struct({ to: Schema.Number }),
      Schema.Struct({ by: Schema.Number })
    ])
  ),
  volume: Schema.optionalKey(Schema.Number),
  muted: Schema.optionalKey(Schema.Boolean),
  captions: Schema.optionalKey(Schema.Boolean)
})

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max)

const mediaIn = (node: Element) =>
  node instanceof HTMLMediaElement
    ? node
    : node.querySelector<HTMLMediaElement>("audio, video")

const captionsOf = (media: HTMLMediaElement) =>
  Array.from(media.textTracks).find(({ kind }) =>
    kind === "captions" || kind === "subtitles"
  )

const apply = (media: HTMLMediaElement, change: typeof MediaChange.Type) => {
  const { captions, muted, seek, volume } = change
  const track = captionsOf(media)

  if (seek !== undefined && Number.isFinite(media.duration)) {
    media.currentTime = clamp(
      "to" in seek ? seek.to : media.currentTime + seek.by,
      media.duration
    )
  }

  if (volume !== undefined) {
    media.volume = clamp(volume, 1)
  }

  if (muted !== undefined) {
    media.muted = muted
  }

  if (captions !== undefined && track !== undefined) {
    track.mode = captions ? "showing" : "hidden"
  }
}

/**
 * Tells an `<audio>` or `<video>`, or the element around it, what to do. The
 * player hears of it from the element's own events, so any component that
 * holds a ref can run it:
 * `$.run(ControlMedia.make({ ref: Sound, change: { seek: { to: 4 }, playing: true } }))`.
 */
export const ControlMedia = Command.make(
  "ControlMedia",
  { args: { ref: Renderer.Ref, change: MediaChange } },
  Effect.fnUntraced(function*({ change, ref }) {
    const node = yield* Renderer.Refs.use((refs) => refs.lookup(ref))
    const element: unknown = Option.getOrUndefined(node)
    const media = element instanceof Element ? mediaIn(element) : null

    if (media === null) {
      return Component.noop
    }

    apply(media, change)

    if (change.playing === true) {
      // When the browser refuses, the element stays paused and reports that.
      yield* Effect.ignore(Effect.tryPromise(() => media.play()))
    } else if (change.playing === false) {
      media.pause()
    }

    return Component.noop
  })
)

const playbackOf = (media: HTMLMediaElement) => {
  if (
    media.error !== null ||
    media.networkState === HTMLMediaElement.NETWORK_NO_SOURCE
  ) {
    return "failed"
  }

  return media.paused ? "paused" : "playing"
}

const captionsStateOf = (media: HTMLMediaElement) => {
  const track = captionsOf(media)

  if (track === undefined) {
    return "none"
  }

  return track.mode === "showing" ? "on" : "off"
}

const read = (media: HTMLMediaElement): typeof MediaState.Type => ({
  playback: playbackOf(media),
  time: media.currentTime,
  duration: Number.isFinite(media.duration) ? media.duration : null,
  volume: media.volume,
  muted: media.muted,
  captions: captionsStateOf(media)
})

const mediaEvents = [
  "loadedmetadata",
  "durationchange",
  "play",
  "pause",
  "ended",
  "timeupdate",
  "seeked",
  "volumechange",
  "emptied",
  "error"
] as const

/** Reports the media element inside `root`, now and on each of its events. */
const WatchMedia = Mount.makeStream(
  "WatchMedia",
  {},
  (root: HTMLElement) =>
    Stream.callback<typeof MediaState.Type>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          let measuring = false

          const report = () => {
            const media = mediaIn(root)

            if (media === null) {
              return
            }

            // A MediaRecorder file carries no length. Jumping past its end
            // makes the browser work it out. It has to say it's a recording:
            // a live stream looks the same and has no end to find.
            if (
              media.duration === Number.POSITIVE_INFINITY &&
              media.hasAttribute("data-recorded") && !measuring
            ) {
              measuring = true
              media.currentTime = Number.MAX_SAFE_INTEGER
            }

            if (measuring && Number.isFinite(media.duration)) {
              measuring = false
              media.currentTime = 0
            }

            if (!measuring) {
              Queue.offerUnsafe(queue, read(media))
            }
          }

          const tracks = mediaIn(root)?.textTracks

          // Media events don't bubble, but they can be captured on the way in.
          for (const name of mediaEvents) {
            root.addEventListener(name, report, true)
          }

          tracks?.addEventListener("change", report)
          report()

          return () => {
            for (const name of mediaEvents) {
              root.removeEventListener(name, report, true)
            }

            tracks?.removeEventListener("change", report)
          }
        }),
        (detach) => Effect.sync(detach)
      )
    )
)

const MediaMessage = UiSchema.TaggedEnum({
  ReportedMedia: { state: MediaState },
  PressedPlay: {},
  PressedMute: {},
  PressedCaptions: {},
  Skipped: { seconds: Schema.Number },
  MovedSeekBar: { time: Schema.Number },
  MovedVolume: { volume: Schema.Number }
})

const Root = Html.ref("AudioPlayer.root", "div")

/** `4` as `0:04`, `3671` as `1:01:11`, and `null` as `--:--`. */
const formatTime = (seconds: number | null): string => {
  if (seconds === null) {
    return "--:--"
  }

  const whole = Math.floor(seconds)
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor(whole / 60) % 60
  const rest = String(whole % 60).padStart(2, "0")

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}`
    : `${minutes}:${rest}`
}

const letters = new Map<string, typeof MediaMessage.Type>([
  ["k", MediaMessage.PressedPlay()],
  ["j", MediaMessage.Skipped({ seconds: -10 })],
  ["l", MediaMessage.Skipped({ seconds: 10 })],
  ["m", MediaMessage.PressedMute()],
  ["c", MediaMessage.PressedCaptions()]
])

const sideways = [["ArrowLeft", -5], ["ArrowRight", 5]] as const
const upright = [["ArrowDown", -0.05], ["ArrowUp", 0.05]] as const

const around = {
  time: new Map<string, number>(sideways),
  volume: new Map<string, number>(upright)
}

/** What the arrows and page keys do in each place: seconds of time, or steps of volume from 0 to 1. */
const steps = {
  controls: around,
  screen: around,
  seek: {
    time: new Map<string, number>([
      ...sideways,
      ["ArrowDown", -5],
      ["ArrowUp", 5],
      ["PageDown", -10],
      ["PageUp", 10]
    ]),
    volume: new Map<string, number>()
  },
  volume: {
    time: new Map<string, number>(),
    volume: new Map<string, number>([
      ...upright,
      ["ArrowLeft", -0.05],
      ["ArrowRight", 0.05],
      ["PageDown", -0.5],
      ["PageUp", 0.5]
    ])
  }
}

const isTaken = ({ alt, ctrl, editable, meta }: Html.KeyPayload) =>
  ctrl || alt || meta || editable

/** Home and End: the ends of the file, or silence and full volume. */
const goToEdge = (
  duration: number | null,
  on: keyof typeof steps,
  edge: "start" | "end"
) =>
  on === "volume"
    ? MediaMessage.MovedVolume({ volume: edge === "end" ? 1 : 0 })
    : MediaMessage.MovedSeekBar({ time: edge === "end" ? duration ?? 0 : 0 })

/** What a key does while focus is on `on`. */
const keyMessage = (
  { captions, duration, heard }: {
    readonly captions: typeof MediaState.Type["captions"]
    readonly duration: number | null
    readonly heard: number
  },
  on: keyof typeof steps,
  { key, shift }: Html.KeyPayload
) => {
  if (key === "Home" || key === "End") {
    return goToEdge(duration, on, key === "End" ? "end" : "start")
  }

  const louder = steps[on].volume.get(key)

  if (louder !== undefined) {
    return MediaMessage.MovedVolume({ volume: clamp(heard + louder, 1) })
  }

  const seconds = steps[on].time.get(key)

  if (seconds !== undefined) {
    const far = shift && on === "seek" ? 2 : 1

    return MediaMessage.Skipped({ seconds: far * seconds })
  }

  return key === "c" && captions === "none" ? undefined : letters.get(key)
}

/**
 * The behaviour of a player, for the `<audio>` or `<video>` you put inside
 * `AudioPlayerBar`. Its Model only mirrors what the element reports.
 *
 * A file from `MediaRecorder` carries no length: give its element
 * `data-recorded` to have the player work it out.
 *
 * Draw the parts below in its `view`:
 *
 * `AudioPlayer(h, { props: { label: "Voice note" }, view: (player) => AudioPlayerBar(h, player).children(h.audio.attr("src", "/note.mp3"), AudioPlayerPlay(h, player), AudioPlayerSeek(h, player)) })`
 */
export const AudioPlayer = Html.component({
  name: "AudioPlayer",
  props: Schema.Struct({
    /** Names the group of controls for screen readers. */
    label: Schema.String
  }),
  model: MediaState,
  message: MediaMessage
}).make({
  init: () => ({
    playback: "paused",
    time: 0,
    duration: null,
    volume: 1,
    muted: false,
    captions: "none"
  }),
  update: ($, message) => {
    const control = (change: typeof MediaChange.Type) =>
      $.run(ControlMedia.make({ ref: Root, change }))

    return MediaMessage.match(message, {
      ReportedMedia: ({ state }) => $.set(state),
      PressedPlay: () => control({ playing: $.model.playback !== "playing" }),
      PressedMute: () =>
        $.model.muted || $.model.volume === 0
          ? control({ muted: false, volume: $.model.volume || 0.5 })
          : control({ muted: true }),
      PressedCaptions: () => control({ captions: $.model.captions !== "on" }),
      Skipped: ({ seconds }) => control({ seek: { by: seconds } }),
      MovedSeekBar: ({ time }) => control({ seek: { to: time } }),
      MovedVolume: ({ volume }) => control({ volume, muted: false })
    })
  },
  parts: (p, model) => {
    const { duration, time, volume } = model
    const heard = model.muted ? 0 : volume

    // The nearest element with a key handler gets the key, so each of them
    // answers all of the player's keys.
    const onKey = (on: keyof typeof steps) => (event: Html.KeyPayload) => {
      if (isTaken(event)) {
        return undefined
      }

      return on === "screen" && event.key === " "
        ? MediaMessage.PressedPlay()
        : keyMessage({ ...model, heard }, on, event)
    }

    const prevent = { preventDefault: true }

    return {
      ...model,
      root: p.part("div", (b) =>
        b.ref(Root)
          .attrs({
            role: "group",
            "aria-label": p.props.label,
            "data-state": model.playback,
            // Time runs left to right in every language's players.
            dir: "ltr"
          })
          .onMount(
            WatchMedia().pipe(
              Mount.map((state) => MediaMessage.ReportedMedia({ state }))
            )
          )
          .on("keydown", onKey("controls"), prevent)),
      screen: p.part("video", (b) =>
        b.attrs({ tabindex: "0", playsinline: "" })
          .on("click", MediaMessage.PressedPlay())
          .on("keydown", onKey("screen"), prevent)),
      play: p.part("button", (b) => b.on("click", MediaMessage.PressedPlay())),
      mute: p.part("button", (b) => b.on("click", MediaMessage.PressedMute())),
      captionsToggle: p.part(
        "button",
        (b) =>
          b.attr("aria-pressed", model.captions === "on" ? "true" : "false")
            .disabled(model.captions === "none")
            .on("click", MediaMessage.PressedCaptions())
      ),
      skip: p.part(
        "button",
        (b, seconds: number) =>
          b.disabled(duration === null)
            .on("click", MediaMessage.Skipped({ seconds }))
      ),
      seekBar: p.part("input", (b) =>
        b.attrs({
          type: "range",
          min: "0",
          max: String(duration ?? 0),
          step: "any",
          "aria-label": "Seek",
          "aria-valuetext": `${formatTime(time)} of ${formatTime(duration)}`
        })
          .value(String(time))
          .disabled(duration === null)
          .on(
            "input",
            ({ value }) => MediaMessage.MovedSeekBar({ time: Number(value) })
          )
          .on("keydown", onKey("seek"), prevent)),
      volumeBar: p.part("input", (b) =>
        b.attrs({
          type: "range",
          min: "0",
          max: "1",
          step: "any",
          "aria-label": "Volume",
          "aria-valuetext": `${Math.round(heard * 100)}%`
        })
          .value(String(heard))
          .on(
            "input",
            ({ value }) => MediaMessage.MovedVolume({ volume: Number(value) })
          )
          .on("keydown", onKey("volume"), prevent))
    }
  }
})

export type AudioPlayerParts = Component.Headless.Parts<typeof AudioPlayer>

interface ClassOption {
  readonly class?: string | undefined
}

/** The row around the `<audio>` and its controls. The keys work while focus is in it. */
export const AudioPlayerBar = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) =>
  player.root(
    h.div.class(
      cn(
        "bg-card text-card-foreground flex w-full min-w-0 items-center gap-2 rounded-xl border p-2",
        options.class
      )
    )
  )

const control = <Msg>(
  h: Html.H<Msg>,
  { class: className, icon, key, name }: ClassOption & {
    readonly icon: IconData
    readonly name: string
    readonly key?: string | undefined
  }
) =>
  Button(h, { variant: "ghost", size: "icon", class: className })
    .attrs({
      "aria-label": name,
      "aria-keyshortcuts": key,
      title: key === undefined ? name : `${name} (${key})`
    })
    .children(Icon(h, icon))

/** Plays and pauses: the K key too. */
export const AudioPlayerPlay = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) => {
  const playing = player.playback === "playing"

  return player.play(
    control(h, {
      icon: playing ? PauseIcon : PlayIcon,
      name: playing ? "Pause" : "Play",
      key: "K",
      class: cn("[&_svg]:fill-current", options.class)
    })
  )
}

/** Skips `seconds`, back when it's negative: 10 each way on the J and L keys. */
export const AudioPlayerSkip = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption & { readonly seconds: number }
) => {
  const { seconds } = options
  const back = seconds < 0
  const letter = back ? "J" : "L"

  return player.skip(
    control(h, {
      icon: back ? RotateCcwIcon : RotateCwIcon,
      name: `${back ? "Back" : "Forward"} ${Math.abs(seconds)} seconds`,
      // The keys skip 10, so only those buttons name one.
      key: Math.abs(seconds) === 10 ? letter : undefined,
      class: options.class
    }),
    seconds
  )
}

/** Mutes and unmutes: the M key too. */
export const AudioPlayerMute = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) => {
  const silent = player.muted || player.volume === 0

  return player.mute(
    control(h, {
      icon: silent ? VolumeXIcon : Volume2Icon,
      name: silent ? "Unmute" : "Mute",
      key: "M",
      class: options.class
    })
  )
}

const range =
  "focus-visible:[&::-webkit-slider-thumb]:ring-ring/50 focus-visible:[&::-moz-range-thumb]:ring-ring/50 h-4 min-w-0 cursor-pointer appearance-none bg-transparent outline-none disabled:cursor-default disabled:opacity-50 [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-background focus-visible:[&::-moz-range-thumb]:ring-3 [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(to_right,var(--primary)_var(--fill),var(--input)_var(--fill))] [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--primary)_var(--fill),var(--input)_var(--fill))] [&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background focus-visible:[&::-webkit-slider-thumb]:ring-3"

/** Where it is in the file. Off until the length is known. */
export const AudioPlayerSeek = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) =>
  player.seekBar(
    h.input.class(cn(range, "flex-1", options.class)).style({
      "--fill": `${100 * player.time / Math.max(player.duration ?? 1, 0.1)}%`
    })
  )

export const AudioPlayerVolume = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) =>
  player.volumeBar(
    h.input.class(cn(range, "w-16", options.class)).style({
      "--fill": `${player.muted ? 0 : 100 * player.volume}%`
    })
  )

/** The time so far, or with `show: "duration"` the file's length. */
export const AudioPlayerTime = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption & {
    readonly show?: "elapsed" | "duration" | undefined
  } = {}
) =>
  h.span.class(
    cn("text-muted-foreground shrink-0 text-xs tabular-nums", options.class)
  ).children(
    formatTime(options.show === "duration" ? player.duration : player.time)
  )

/** Says the file couldn't be played. `undefined` while it can. */
export const AudioPlayerError = <Msg>(
  h: Html.H<Msg>,
  player: AudioPlayerParts,
  options: ClassOption = {}
) =>
  player.playback === "failed"
    ? h.p.attr("role", "alert").class(
      cn("text-destructive text-sm", options.class)
    ).children("This file couldn't be played.")
    : undefined
