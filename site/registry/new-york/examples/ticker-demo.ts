import { Icon } from "@/registry/new-york/lib/icon"
import { PauseIcon, PlayIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import { Card } from "@/registry/new-york/ui/card"
import { Ticker } from "@/registry/new-york/ui/ticker"
import { Schema, Stream } from "effect"
import { Subscription, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const quotes = [
  {
    symbol: "KELP",
    open: 68.4,
    accent: "linear-gradient(135deg, #0f766e, #15803d)"
  },
  {
    symbol: "LUMO",
    open: 1312.5,
    accent: "linear-gradient(135deg, #b45309, #be123c)"
  },
  {
    symbol: "QUAY",
    open: 0.0824,
    accent: "linear-gradient(135deg, #1d4ed8, #6d28d9)"
  }
]

// A made-up feed: each quote's change since the open, in percent.
const drift = [
  [1.84, -0.62, 0],
  [2.11, -0.9, 0.36],
  [1.7, -1.24, 0.85],
  [-0.35, -0.41, 1.33],
  [0.52, 0.28, -0.24]
]

const TickerDemoMessage = UiSchema.TaggedEnum({
  ReceivedPrices: {},
  ClickedPause: {}
})

export const TickerDemo = Html.component({
  name: "TickerDemo",
  model: Schema.Struct({
    tick: Schema.Number,
    feed: Schema.Literals(["live", "paused"])
  }),
  message: TickerDemoMessage
}).make({
  init: () => ({ tick: 0, feed: "live" }),
  update: {
    ReceivedPrices: ($) =>
      $.evolve({ tick: (tick) => (tick + 1) % drift.length }),
    ClickedPause: ($) =>
      $.evolve({ feed: (feed) => feed === "live" ? "paused" : "live" })
  },
  subscriptions: ({ model }) => [
    model.feed === "live" &&
    Subscription.make(
      "prices",
      Stream.tick("2 seconds").pipe(
        Stream.drop(1),
        Stream.map(() => TickerDemoMessage.ReceivedPrices())
      )
    )
  ],
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-4").children(
      Card(h, { class: "gap-1 px-4" }).children(
        h.div.class("flex items-center justify-between").children(
          h.h3.class("font-medium").children("Watchlist"),
          Button(h, { variant: "ghost", size: "sm", class: "-me-2.5 min-w-23" })
            .on("click", TickerDemoMessage.ClickedPause())
            .children(
              Icon(h, model.feed === "live" ? PauseIcon : PlayIcon),
              model.feed === "live" ? "Pause" : "Resume"
            )
        ),
        h.ul.class("flex flex-col").children(
          quotes.map(({ accent, open, symbol }, index) => {
            const change = drift[model.tick]?.[index] ?? 0

            return h.li.key(symbol).class("flex py-1.5").children(
              Ticker(h, {
                symbol,
                accent,
                change,
                price: open * (1 + change / 100),
                class: "w-full"
              })
            )
          })
        )
      ),
      h.p.class("text-muted-foreground text-sm leading-7").children(
        "In Berlin ",
        Ticker(h, {
          symbol: "FJRD",
          price: 1204.9,
          change: 0.75,
          currency: "EUR",
          locale: "de-DE"
        }),
        " closed higher, while ",
        Ticker(h, {
          symbol: "MESA",
          price: 102_845.75,
          change: -1.5,
          currency: "INR",
          locale: "en-IN"
        }),
        " fell in Mumbai. ",
        Ticker(h, {
          symbol: "NAMI",
          price: 150.46,
          change: 0.2,
          currency: "JPY"
        }),
        " held in Tokyo."
      )
    )
})
