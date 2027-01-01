import { Icon } from "@/registry/new-york/lib/icon"
import { CircleCheckIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle
} from "@/registry/new-york/ui/item"
import { Spinner } from "@/registry/new-york/ui/spinner"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const SpinnerDemoMessage = UiSchema.TaggedEnum({
  ClickedPay: {},
  FinishedPayment: {}
})

// Stands in for a real payment.
const Pay = Command.make(
  "Pay",
  {},
  () =>
    Effect.sleep("2 seconds").pipe(
      Effect.as(SpinnerDemoMessage.FinishedPayment())
    )
)

const titles = {
  idle: "Ferry tickets",
  paying: "Paying for ferry tickets…",
  paid: "Ferry tickets are paid"
}

const labels = { idle: "Pay", paying: "Paying", paid: "Pay again" }

export const SpinnerDemo = Html.component({
  name: "SpinnerDemo",
  model: Schema.Struct({
    status: Schema.Literals(["idle", "paying", "paid"])
  }),
  message: SpinnerDemoMessage
}).make({
  init: () => ({ status: "idle" as const }),
  update: {
    // Refused: one payment at a time.
    ClickedPay: ($) =>
      $.model.status === "paying"
        ? $.model
        : $.evolve({ status: () => "paying" as const }).run(Pay.make()),
    FinishedPayment: ($) => $.evolve({ status: () => "paid" as const })
  },
  view: (h, model) => {
    const paying = model.status === "paying"

    return h.div.class("flex w-full max-w-xs flex-col items-center gap-6")
      .children(
        Item(h, { variant: "muted" }).children(
          ItemMedia(h).children(
            paying
              ? Spinner(h).key("spinner")
              : Icon(h, CircleCheckIcon, {
                class: model.status === "paid" ? "size-4" : "size-4 opacity-30"
              }).key("done")
          ),
          ItemContent(h).children(
            ItemTitle(h).children(
              h.output.children(titles[model.status])
            )
          ),
          ItemActions(h).children(
            h.span.class("text-sm tabular-nums").children("$84.00")
          )
        ),
        Button(h, { class: "min-w-24" })
          .attr("aria-disabled", paying ? "true" : undefined)
          .on("click", SpinnerDemoMessage.ClickedPay())
          .children(
            paying &&
              Spinner(h).attrs({
                role: undefined,
                "aria-label": undefined,
                "aria-hidden": "true"
              }),
            labels[model.status]
          ),
        h.div.class("text-muted-foreground flex items-center gap-4").children(
          ["size-3", "size-4", "size-6", "size-8"].map((size) =>
            Spinner(h, { class: size }).key(size)
          )
        )
      )
  }
})
