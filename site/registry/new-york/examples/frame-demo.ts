// Register the elements once, at your app's entry point: import "@ui-sdk/web/input"
import { Button } from "@/registry/new-york/ui/button"
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle
} from "@/registry/new-york/ui/frame"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const FrameDemoMessage = UiSchema.TaggedEnum({
  ChangedSeats: { by: Schema.Number },
  TypedEmail: { email: Schema.String },
  SubmittedBilling: {}
})

const minimum = 1

const price = 12

export const FrameDemo = Html.component({
  name: "FrameDemo",
  model: Schema.Struct({
    seats: Schema.Number,
    email: Schema.String,
    note: Schema.String
  }),
  message: FrameDemoMessage
}).make({
  init: () => ({ seats: 3, email: "", note: "Not saved yet." }),
  update: {
    ChangedSeats: ($, { by }) =>
      $.model.seats + by < minimum
        ? $.evolve({ note: () => "A plan needs at least one seat." })
        : $.evolve({
          seats: (seats) => seats + by,
          note: () => "Not saved yet."
        }),
    TypedEmail: ($, { email }) =>
      $.evolve({ email: () => email, note: () => "Not saved yet." }),
    SubmittedBilling: ($) =>
      $.model.email.includes("@")
        ? $.evolve({
          note: () =>
            `Saved. Invoices for ${$.model.seats} ${
              $.model.seats === 1 ? "seat" : "seats"
            } go to ${$.model.email}.`
        })
        : $.evolve({ note: () => "Add an email address for the invoices." })
  },
  view: (h, model) =>
    h.form
      .class("w-full max-w-md")
      .attr("novalidate", "")
      .on("submit", FrameDemoMessage.SubmittedBilling(), {
        preventDefault: true
      })
      .children(
        Frame(h).children(
          FrameHeader(h).children(
            FrameTitle(h).children("Billing"),
            FrameDescription(h).children("Both panels save together.")
          ),
          FramePanel(h, { class: "flex items-center justify-between gap-4" })
            .children(
              h.div.children(
                h.p.class("font-medium").children("Seats"),
                h.p.class("text-muted-foreground tabular-nums").children(
                  `$${model.seats * price} a month`
                )
              ),
              h.div.class("flex items-center gap-2").children(
                Button(h, { variant: "outline", size: "icon-sm" })
                  .attr("aria-label", "Remove a seat")
                  .on("click", FrameDemoMessage.ChangedSeats({ by: -1 }))
                  .children("−"),
                h.output.class("w-6 text-center tabular-nums")
                  .attr("aria-label", "Seats").children(String(model.seats)),
                Button(h, { variant: "outline", size: "icon-sm" })
                  .attr("aria-label", "Add a seat")
                  .on("click", FrameDemoMessage.ChangedSeats({ by: 1 }))
                  .children("+")
              )
            ),
          FramePanel(h, { class: "flex flex-col gap-2" }).children(
            Label(h).attr("for", "frame-demo-email").children(
              "Send invoices to"
            ),
            Input.text(h, {
              input: InputControl(h).attrs({
                id: "frame-demo-email",
                type: "email",
                autocomplete: "email",
                placeholder: "accounts@example.com"
              }),
              value: model.email,
              onChange: (email) => FrameDemoMessage.TypedEmail({ email })
            })
          ),
          FrameFooter(h).children(
            h.output.class("min-w-0 flex-1").children(model.note),
            Button(h, { size: "sm" }).attr("type", "submit").children("Save")
          )
        )
      )
})
