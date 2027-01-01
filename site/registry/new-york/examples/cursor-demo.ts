import { Icon } from "@/registry/new-york/lib/icon"
import { PauseIcon, PlayIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Cursor,
  CursorBody,
  CursorMessage,
  CursorName,
  CursorPointer
} from "@/registry/new-york/ui/cursor"
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"

// In your app, these places arrive from the other people's browsers.
const people = [
  {
    name: "Priya",
    color: "blue",
    path: [[12, 18], [30, 40], [52, 30], [38, 12]],
    message: "Moving the logo"
  },
  {
    name: "Tomasz",
    color: "pink",
    path: [[58, 62], [44, 70], [60, 48], [64, 74]],
    message: undefined
  },
  {
    name: "Ines",
    color: "amber",
    path: [[24, 72], [20, 56], [30, 78], [14, 66]],
    message: undefined
  }
] as const

const CursorDemoMessage = UiSchema.TaggedEnum({
  ReceivedPlaces: {},
  ToggledPlaying: {},
  PrefersReducedMotion: { reduced: Schema.Boolean }
})

export const CursorDemo = Html.component({
  name: "CursorDemo",
  model: Schema.Struct({ step: Schema.Number, playing: Schema.Boolean }),
  message: CursorDemoMessage
}).make({
  init: () => ({ step: 0, playing: true }),
  update: {
    ReceivedPlaces: ($) => $.evolve({ step: (step) => step + 1 }),
    ToggledPlaying: ($) => $.evolve({ playing: (playing) => !playing }),
    PrefersReducedMotion: ($, { reduced }) =>
      reduced ? $.evolve({ playing: () => false }) : $.model
  },
  subscriptions: ({ model }) => [
    HtmlSubscription.onMediaQuery(
      "(prefers-reduced-motion: reduce)",
      (reduced) => CursorDemoMessage.PrefersReducedMotion({ reduced })
    ),
    model.playing &&
    Subscription.make(
      "places",
      Stream.tick(1500).pipe(
        Stream.drop(1),
        Stream.map(() => CursorDemoMessage.ReceivedPlaces())
      )
    )
  ],
  view: (h, model) =>
    h.div.class("flex w-full max-w-lg flex-col gap-3").children(
      h.div.class(
        "bg-card relative h-64 overflow-hidden rounded-xl border bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[20px_20px]"
      ).children(
        people.map(({ color, message, name, path }) => {
          const [x, y] = path[model.step % path.length] ?? path[0]

          return Cursor(h, { x, y, color }).key(name).children(
            CursorPointer(h),
            CursorBody(h).children(
              CursorName(h).children(name),
              message !== undefined && CursorMessage(h).children(message)
            )
          )
        })
      ),
      h.div.class("flex items-center justify-between gap-2").children(
        h.p.class("text-muted-foreground text-sm").children(
          "Three people on one board."
        ),
        Button(h, { variant: "outline", size: "sm", class: "min-w-20" })
          .on("click", CursorDemoMessage.ToggledPlaying())
          .children(
            Icon(h, model.playing ? PauseIcon : PlayIcon),
            model.playing ? "Pause" : "Play"
          )
      )
    )
})
