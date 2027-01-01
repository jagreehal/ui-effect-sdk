// Register the elements once, at your app's entry point: import "@ui-sdk/web/drawer"
import { Button } from "@/registry/new-york/ui/button"
import {
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerGrip,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger
} from "@/registry/new-york/ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const slots = [
  { id: "7", time: "7:00", detail: "Low tide, flat water", seats: 4 },
  { id: "9", time: "9:30", detail: "Best light on the cliffs", seats: 0 },
  { id: "13", time: "13:00", detail: "Lunch on board", seats: 2 },
  { id: "18", time: "18:15", detail: "Back after sunset", seats: 6 }
]

const timeOf = (id: string | null) => slots.find((slot) => slot.id === id)?.time

const Side = Schema.Literals(["bottom", "right"])

const DrawerDemoMessage = UiSchema.TaggedEnum({
  ToggledDrawer: { side: Side, open: Schema.Boolean },
  ChoseSlot: { id: Schema.String },
  ClickedBook: {}
})

export const DrawerDemo = Html.component({
  name: "DrawerDemo",
  model: Schema.Struct({
    open: Schema.NullOr(Side),
    choice: Schema.NullOr(Schema.String),
    booked: Schema.NullOr(Schema.String),
    refusal: Schema.String
  }),
  message: DrawerDemoMessage
}).make({
  init: () => ({ open: null, choice: null, booked: null, refusal: "" }),
  update: {
    // Each opening starts from the booked time.
    ToggledDrawer: ($, { open, side }) =>
      $.evolve({
        open: () => open ? side : null,
        choice: () => $.model.booked,
        refusal: () => ""
      }),
    // Refused: a boat with no seats left.
    ChoseSlot: ($, { id }) =>
      slots.some((slot) => slot.id === id && slot.seats > 0)
        ? $.evolve({ choice: () => id, refusal: () => "" })
        : $.evolve({
          refusal: () => `The ${timeOf(id)} boat is full. Pick another one.`
        }),
    ClickedBook: ($) =>
      $.model.choice === null
        ? $.evolve({ refusal: () => "Pick a time first." })
        : $.evolve({ open: () => null, booked: () => $.model.choice })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-3").children(
      h.div.class("flex gap-2").children(
        (["bottom", "right"] as const).map((side) =>
          Drawer(h).key(side).attr("side", side).pipe(
            Drawer.open(
              model.open === side,
              (open) => DrawerDemoMessage.ToggledDrawer({ open, side })
            )
          ).children(
            DrawerTrigger(h)(
              Button(h, { variant: "outline" }).children(
                side === "bottom" ? "From the bottom" : "From the right"
              )
            ),
            DrawerBackdrop(h),
            DrawerContent(h).children(
              side === "bottom" && DrawerGrip(h),
              DrawerHeader(h).children(
                DrawerTitle(h).children("Pick a sailing"),
                DrawerDescription(h).children(
                  "Every trip takes two hours and leaves from pier 3."
                )
              ),
              DrawerBody(h).children(
                h.div
                  .class("grid gap-2")
                  .attrs({
                    role: "radiogroup",
                    "aria-label": "Sailing"
                  })
                  .children(
                    slots.map((slot) =>
                      h.label
                        .key(slot.id)
                        .class(
                          "has-checked:border-primary has-checked:bg-muted has-focus-visible:border-ring has-focus-visible:ring-ring/50 hover:bg-muted/50 flex cursor-pointer items-center gap-3 rounded-lg border p-3 has-focus-visible:ring-3"
                        )
                        .children(
                          h.span.class("grid flex-1 gap-0.5").children(
                            h.span.class("font-medium tabular-nums").children(
                              slot.time
                            ),
                            h.span.class("text-muted-foreground").children(
                              `${slot.detail}, ${
                                slot.seats === 0
                                  ? "full"
                                  : `${slot.seats} seats left`
                              }`
                            )
                          ),
                          h.input
                            .class("accent-primary size-4 outline-none")
                            .attrs({
                              type: "radio",
                              name: h.id(`slot-${side}`),
                              value: slot.id
                            })
                            .checked(model.choice === slot.id)
                            .on(
                              "change",
                              DrawerDemoMessage.ChoseSlot({ id: slot.id })
                            )
                        )
                    )
                  ),
                h.p.class("text-destructive mt-2 min-h-5").attr(
                  "role",
                  "status"
                )
                  .children(model.refusal)
              ),
              DrawerFooter(h).children(
                Button(h).on("click", DrawerDemoMessage.ClickedBook()).children(
                  "Book"
                ),
                DrawerClose(h)(
                  Button(h, { variant: "outline" }).children("Cancel")
                )
              )
            )
          )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(
        model.booked === null
          ? "No sailing booked."
          : `Booked the ${timeOf(model.booked)} sailing.`
      )
    )
})
