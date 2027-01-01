import { Button } from "@/registry/new-york/ui/button"
import { Tour } from "@/registry/new-york/ui/tour"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const TourDemoMessage = UiSchema.TaggedEnum({
  ClickedStart: {},
  MovedTour: { step: Schema.Number },
  EndedTour: { finished: Schema.Boolean },
  ClickedAdd: {}
})

const ADD_STEP = 2

export const TourDemo = Html.component({
  name: "TourDemo",
  model: Schema.Struct({
    step: Schema.NullOr(Schema.Number),
    entries: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: TourDemoMessage
}).make({
  init: () => ({
    step: null,
    entries: [
      "Left the north pier",
      "Seals off the point",
      "Lunch at anchor",
      "Wind up to 18 knots",
      "Reefed the main",
      "Back on the mooring"
    ],
    note: "Four short steps."
  }),
  update: {
    ClickedStart: ($) => $.evolve({ step: () => 0 }),
    MovedTour: ($, { step }) => $.evolve({ step: () => step }),
    EndedTour: ($, { finished }) =>
      $.evolve({
        step: () => null,
        note: () =>
          finished ? "You've seen it all." : "You left the tour early."
      }),
    // Adding an entry is what the third step waits for.
    ClickedAdd: ($) =>
      $.evolve({
        entries: (entries) => [`Entry ${entries.length + 1}`, ...entries],
        step: (step) => step === ADD_STEP ? ADD_STEP + 1 : step
      })
  },
  view: (h, { entries, note, step }) =>
    h.div.class("flex w-full max-w-xs flex-col gap-3 text-sm").children(
      h.div.class("flex items-center gap-2").children(
        h.h3.class("flex-1 font-medium").children("Logbook"),
        Button(h, { size: "sm", variant: "outline" })
          .id(h.id("add"))
          .on("click", TourDemoMessage.ClickedAdd())
          .children("Add entry")
      ),
      h.ul
        .id(h.id("entries"))
        .class("h-32 divide-y overflow-y-auto rounded-lg border")
        .attrs({
          tabindex: "0",
          "aria-label": "Entries",
          "data-tour-scroll": ""
        })
        .children(
          entries.map((entry, index) =>
            h.li
              .key(entry)
              .id(
                index === entries.length - 1 ? h.id("last") : h.id(`e${index}`)
              )
              .class("px-3 py-2")
              .children(entry)
          )
        ),
      h.div.class("flex items-center justify-between gap-2").children(
        h.output.class("text-muted-foreground").children(note),
        Button(h, { size: "sm" })
          .on("click", TourDemoMessage.ClickedStart())
          .children("Start the tour")
      ),
      Tour(h, {
        props: {
          step,
          steps: [
            {
              id: "welcome",
              title: "Your logbook",
              description:
                "A quick look around. Press Escape to leave whenever you like."
            },
            {
              id: "entries",
              title: "The day so far",
              description:
                "New entries go on top, so the last trip is at hand.",
              target: h.id("entries")
            },
            {
              id: "add",
              title: "Write something down",
              description:
                "The page still works under the tour. Try the button.",
              target: h.id("add"),
              waitsFor: "Press Add entry"
            },
            {
              id: "last",
              title: "Where it started",
              description: "Scroll down to read back to the first entry.",
              target: h.id("last")
            }
          ]
        },
        onEmit: {
          Moved: ({ step }) => TourDemoMessage.MovedTour({ step }),
          Ended: ({ finished }) => TourDemoMessage.EndedTour({ finished })
        }
      })
    )
})
