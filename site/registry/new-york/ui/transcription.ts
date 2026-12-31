import { cn } from "@/registry/new-york/lib/utils"
import { Array as Arr, Effect, Option, Schema, Stream } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"

/** A phrase and when it's spoken: the shape the AI SDK's `transcribe` returns. */
export const TranscriptionSegment = Schema.Struct({
  text: Schema.String,
  startSecond: Schema.Number,
  endSecond: Schema.Number
})

const TranscriptionMessage = UiSchema.TaggedEnum({
  FocusedSegment: { index: Schema.Number },
  LeftTranscript: {},
  PressedKey: { index: Schema.Number },
  ClickedSegment: { time: Schema.Number }
})

/** `Sought` carries the second a pressed segment starts at. Move your player there. */
export const TranscriptionEvents = UiSchema.TaggedEnum({
  Sought: { time: Schema.Number }
})

const Segment = Html.ref("Transcription.segment", "button")

/** Keeps segment `current` in view by scrolling the transcript's own box, never the page. */
const FollowSegment = Mount.makeStream(
  "FollowSegment",
  { args: { current: Schema.Number } },
  (box: HTMLElement, _args, changes) =>
    changes.pipe(
      Stream.tap(({ current }) =>
        Effect.sync(() => {
          const segment = box.children.item(current)

          if (segment === null) {
            return
          }

          const outer = box.getBoundingClientRect()
          const inner = segment.getBoundingClientRect()

          if (inner.top < outer.top || inner.bottom > outer.bottom) {
            box.scrollBy({
              top: inner.top - outer.top - outer.height / 3,
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth"
            })
          }
        })
      ),
      Stream.drain
    )
)

const stateOf = (
  { endSecond, startSecond }: typeof TranscriptionSegment.Type,
  time: number
) => {
  if (time >= endSecond) {
    return "past"
  }

  return time >= startSecond ? "active" : "future"
}

/**
 * A transcript that follows a player. Pass the player's `time`; a pressed
 * segment emits `Sought`. It's one tab stop, and the arrow keys move in it:
 *
 * `Transcription(h, { props: { label: "Transcript", segments, time: player.time }, onEmit: { Sought: ({ time }) => Message.PressedSegment({ time }) } })`
 */
export const Transcription = Html.component({
  name: "Transcription",
  props: Schema.Struct({
    label: Schema.String,
    segments: Schema.Array(TranscriptionSegment),
    /** Where the player is, in seconds. */
    time: Schema.Number,
    class: Schema.optionalKey(Schema.String)
  }),
  // The segment that has focus, or `null` while focus is elsewhere.
  model: Schema.Struct({ focused: Schema.NullOr(Schema.Number) }),
  message: TranscriptionMessage,
  events: TranscriptionEvents
}).make({
  init: () => ({ focused: null }),
  update: {
    FocusedSegment: ($, { index }) => $.evolve({ focused: () => index }),
    LeftTranscript: ($) => $.evolve({ focused: () => null }),
    PressedKey: ($, { index }) =>
      index < 0 || index >= $.props.segments.length
        ? $.model
        : $.run(
          HtmlCommand.focus(Segment.at(String(index)), () => Component.noop)
        ),
    ClickedSegment: ($, { time }) =>
      $.emit(TranscriptionEvents.Sought({ time }))
  },
  view: (h, model) => {
    const { label, segments, time } = h.props

    const current = Option.getOrElse(
      Arr.findLastIndex(segments, ({ startSecond }) => startSecond <= time),
      () => 0
    )

    const stop = model.focused ?? current

    return h.div
      .attrs({ role: "group", "aria-label": label })
      .class(cn("relative text-sm leading-relaxed", h.props.class))
      .onMount(FollowSegment({ current }))
      .children(
        segments.map((segment, index) => {
          const { startSecond, text } = segment
          const state = stateOf(segment, time)

          const targets = new Map([
            ["ArrowRight", index + 1],
            ["ArrowDown", index + 1],
            ["ArrowLeft", index - 1],
            ["ArrowUp", index - 1],
            ["Home", 0],
            ["End", segments.length - 1]
          ])

          return h.button
            .key(String(index))
            .ref(Segment.at(String(index)))
            .attrs({
              type: "button",
              tabindex: index === stop ? "0" : "-1",
              "data-state": state,
              "aria-current": state === "active" ? "time" : undefined
            })
            .class(
              "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=past]:text-foreground inline rounded-sm px-0.5 text-start transition-colors outline-none focus-visible:ring-3 motion-reduce:transition-none"
            )
            .on("focus", TranscriptionMessage.FocusedSegment({ index }))
            .on("blur", TranscriptionMessage.LeftTranscript())
            .on(
              "click",
              TranscriptionMessage.ClickedSegment({ time: startSecond })
            )
            .on(
              "keydown",
              ({ key }) => {
                const to = targets.get(key)

                return to === undefined
                  ? undefined
                  : TranscriptionMessage.PressedKey({ index: to })
              },
              { preventDefault: true }
            )
            .children(text)
        })
      )
  }
})
