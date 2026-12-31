// Register the elements once, at your app's entry point: import "@ui-sdk/web/segmented-control"
import {
  SegmentedControl,
  SegmentGroup,
  SegmentGroupItem
} from "@/registry/new-york/ui/segment-group"
import { Array as Arr, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const trips = [
  { name: "Fjord walk", month: "May" },
  { name: "Night train", month: "August" },
  { name: "Island hop", month: null }
]

const SegmentGroupDemoMessage = UiSchema.TaggedEnum({
  ChoseView: { view: Schema.NullOr(Schema.String) },
  ChoseOrder: { order: Schema.NullOr(Schema.String) }
})

export const SegmentGroupDemo = Html.component({
  name: "SegmentGroupDemo",
  model: Schema.Struct({
    view: Schema.String,
    order: Schema.String,
    note: Schema.String
  }),
  message: SegmentGroupDemoMessage
}).make({
  init: () => ({ view: "list", order: "newest", note: "3 trips as a list." }),
  update: {
    ChoseView: ($, { view }) => {
      if (view === null) {
        return $.model
      }

      // Refused: a trip with no month has no place on a calendar.
      return view === "calendar"
        ? $.evolve({
          note: () =>
            `Island hop has no month yet, so this stays a ${$.model.view}.`
        })
        : $.evolve({ view: () => view, note: () => `3 trips as a ${view}.` })
    },
    ChoseOrder: ($, { order }) =>
      order === null ? $.model : $.evolve({
        order: () => order,
        note: () => `Now ${order} first.`
      })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col items-center gap-4").children(
      SegmentGroup(h).attr("aria-label", "View").pipe(
        SegmentedControl.value(
          model.view,
          (view) => SegmentGroupDemoMessage.ChoseView({ view })
        )
      ).children(
        SegmentGroupItem(h).attr("value", "list").children("List"),
        SegmentGroupItem(h).attr("value", "grid").children("Grid"),
        SegmentGroupItem(h).attr("value", "calendar").children("Calendar")
      ),
      SegmentGroup(h, { variant: "underline" }).attr("aria-label", "Order")
        .pipe(
          SegmentedControl.value(
            model.order,
            (order) => SegmentGroupDemoMessage.ChoseOrder({ order })
          )
        ).children(
          SegmentGroupItem(h).attr("value", "newest").children("Newest"),
          SegmentGroupItem(h).attr("value", "oldest").children("Oldest")
        ),
      h.ul.class(
        model.view === "grid"
          ? "grid w-full grid-cols-3 gap-2"
          : "flex w-full flex-col gap-2"
      ).children(
        ...(model.order === "newest" ? trips : Arr.reverse(trips)).map((trip) =>
          h.li.key(trip.name).class("rounded-lg border p-2 text-sm").children(
            trip.name,
            h.span.class("text-muted-foreground block text-xs").children(
              trip.month ?? "No month"
            )
          )
        )
      ),
      h.output.class("text-muted-foreground text-center text-sm").children(
        model.note
      )
    )
})
