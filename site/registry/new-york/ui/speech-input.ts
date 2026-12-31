import { Icon } from "@/registry/new-york/lib/icon"
import { MicIcon, SquareIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Predicate, Queue, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// The part of the browser's speech recognition used here. TypeScript has no types for it.
interface Recognition extends EventTarget {
  lang: string
  continuous: boolean
  readonly start: () => void
  readonly stop: () => void
  readonly abort: () => void
}

interface ResultEvent extends Event {
  readonly resultIndex: number
  readonly results: ArrayLike<{
    readonly 0: { readonly transcript: string }
    readonly isFinal: boolean
  }>
}

const hasResults = (event: Event): event is ResultEvent => "results" in event

const isRecognizer = (value: unknown): value is new() => Recognition =>
  Predicate.isFunction(value)

/** Chrome's and Safari's have a prefix. */
const findRecognizer = () => {
  const standard = "SpeechRecognition" in window
    ? window.SpeechRecognition
    : undefined

  const prefixed = "webkitSpeechRecognition" in window
    ? window.webkitSpeechRecognition
    : undefined

  const found = standard ?? prefixed

  return isRecognizer(found) ? found : undefined
}

const Phase = Schema.Literals([
  "idle",
  "listening",
  "stopping",
  "unsupported"
])

const SpeechInputMessage = UiSchema.TaggedEnum({
  FoundNoRecognition: {},
  PressedMicrophone: {},
  HeardPhrase: { text: Schema.String },
  HitError: { error: Schema.String },
  StoppedListening: {}
})

/** `Heard` carries each phrase once it's final. `Failed` says in words why it couldn't listen: show it. */
export const SpeechInputEvents = UiSchema.TaggedEnum({
  Heard: { text: Schema.String },
  Failed: { reason: Schema.String }
})

const unsupported =
  "This browser can't turn speech into text. Chrome, Edge and Safari can."

const reasonFor = (error: string) => {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "This page isn't allowed to use the microphone. Allow it in your browser's site settings."
    case "audio-capture":
      return "No microphone was found."
    case "no-speech":
      return "Nothing was heard. Press the microphone and try again."
    case "network":
      return "Speech recognition needs a connection, and there isn't one."
    case "language-not-supported":
      return "This browser can't recognize that language."
    default:
      return "Speech recognition stopped working. Try again."
  }
}

/** Listens while `phase` says so, and lets go of the microphone when the button leaves the page. */
const Listen = Mount.makeStream(
  "Listen",
  { args: { phase: Phase, lang: Schema.String } },
  (_button: HTMLElement, _args, changes) =>
    Stream.callback<typeof SpeechInputMessage.Type>(
      Effect.fnUntraced(function*(queue) {
        const Recognizer = findRecognizer()

        if (Recognizer === undefined) {
          Queue.offerUnsafe(queue, SpeechInputMessage.FoundNoRecognition())

          return
        }

        let active: Recognition | undefined

        yield* Effect.addFinalizer(() =>
          Effect.sync(() => {
            active?.abort()
          })
        )

        const start = (lang: string) => {
          const recognition = new Recognizer()
          recognition.lang = lang
          recognition.continuous = true

          recognition.addEventListener("result", (event) => {
            if (!hasResults(event)) {
              return
            }

            const { resultIndex, results } = event

            for (const result of Array.from(results).slice(resultIndex)) {
              const text = result[0].transcript.trim()

              if (result.isFinal && text !== "") {
                Queue.offerUnsafe(
                  queue,
                  SpeechInputMessage.HeardPhrase({ text })
                )
              }
            }
          })

          recognition.addEventListener("error", (event) => {
            const error = "error" in event ? String(event.error) : ""
            Queue.offerUnsafe(queue, SpeechInputMessage.HitError({ error }))
          })

          recognition.addEventListener("end", () => {
            active = undefined
            Queue.offerUnsafe(queue, SpeechInputMessage.StoppedListening())
          })

          active = recognition
          recognition.start()
        }

        yield* Stream.runForEach(
          changes,
          ({ lang, phase }) =>
            Effect.sync(() => {
              if (phase === "listening" && active === undefined) {
                start(lang)
              } else if (phase === "stopping") {
                active?.stop()
              }
            })
        ).pipe(Effect.forkScoped)
      })
    )
)

const names = {
  idle: "Start voice input",
  listening: "Stop voice input",
  stopping: "Finishing voice input",
  unsupported: "Voice input isn't available in this browser"
} as const

/**
 * A microphone button that types what people say. Press it to start, which is
 * when the browser asks for the microphone, and again to stop:
 *
 * `SpeechInput(h, { props: {}, onEmit: { Heard: ({ text }) => Message.HeardPhrase({ text }), Failed: ({ reason }) => Message.FailedToListen({ reason }) } })`
 *
 * Works in Chrome, Edge and Safari. Firefox has no speech recognition, so the
 * button is disabled there.
 */
export const SpeechInput = Html.component({
  name: "SpeechInput",
  props: Schema.Struct({
    /** The language spoken, such as `en-GB`. The page's own when left out. */
    lang: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ phase: Phase }),
  message: SpeechInputMessage,
  events: SpeechInputEvents
}).make({
  init: () => ({ phase: "idle" }),
  update: {
    FoundNoRecognition: ($) =>
      $.evolve({ phase: () => "unsupported" }).emit(
        SpeechInputEvents.Failed({ reason: unsupported })
      ),
    PressedMicrophone: ($) => {
      const { phase } = $.model

      if (phase === "idle") {
        return $.evolve({ phase: () => "listening" })
      }

      return phase === "listening"
        ? $.evolve({ phase: () => "stopping" })
        : $.model
    },
    // The last phrase can arrive after the press that stops it.
    HeardPhrase: ($, { text }) => $.emit(SpeechInputEvents.Heard({ text })),
    HitError: ($, { error }) =>
      error === "aborted"
        ? $.model
        : $.emit(SpeechInputEvents.Failed({ reason: reasonFor(error) })),
    StoppedListening: ($) => $.evolve({ phase: () => "idle" })
  },
  view: (h, { phase }) => {
    const listening = phase === "listening"

    return h.span.class("relative inline-flex").attr("data-state", phase)
      .children(
        listening &&
          h.span.attr("aria-hidden", "true").class(
            "bg-destructive/30 absolute inset-0 animate-[speech-input-ring_1.6s_ease-out_infinite] rounded-full motion-reduce:hidden"
          ),
        Button(h, {
          size: "icon",
          variant: listening ? "destructive" : "default",
          class: cn("relative rounded-full", h.props.class)
        })
          .attr("aria-label", names[phase])
          .disabled(phase === "unsupported")
          .on("click", SpeechInputMessage.PressedMicrophone())
          .onMount(Listen({ phase, lang: h.props.lang ?? "" }))
          .children(
            Icon(h, listening ? SquareIcon : MicIcon, {
              class: listening ? "size-3 fill-current" : undefined
            })
          )
      )
  }
})
