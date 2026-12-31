// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/input"
import {
  CreditCard,
  CreditCardBack,
  CreditCardChip,
  CreditCardCode,
  CreditCardDetails,
  CreditCardFront,
  CreditCardNetwork,
  CreditCardNumber
} from "@/registry/new-york/ui/credit-card"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 21

const CreditCardDemoMessage = UiSchema.TaggedEnum({
  TurnedCard: {},
  TypedName: { name: Schema.String }
})

/** Long names lose their middle, as a bank prints them: `Maria del Carmen Ortega` as `MARIA D C ORTEGA`. */
const printed = (name: string): string => {
  const words = name.trim().toUpperCase().split(/\s+/)
  const full = words.join(" ")

  return full.length <= LIMIT
    ? full
    : words.map((word, index) =>
      index === 0 || index === words.length - 1 ? word : word.slice(0, 1)
    ).join(" ").slice(0, LIMIT)
}

export const CreditCardDemo = Html.component({
  name: "CreditCardDemo",
  model: Schema.Struct({
    side: Schema.Literals(["front", "back"]),
    name: Schema.String
  }),
  message: CreditCardDemoMessage
}).make({
  init: () => ({ side: "front", name: "Nadia Osei" }),
  update: {
    TurnedCard: ($) =>
      $.evolve({ side: (side) => side === "front" ? "back" : "front" }),
    // The name is on the front, so typing shows it.
    TypedName: ($, { name }) =>
      $.evolve({ name: () => name, side: () => "front" })
  },
  view: (h, { name, side }) => {
    const shown = printed(name)

    return h.div.class("flex w-full max-w-sm flex-col gap-5").children(
      CreditCard(h, { side })
        .on("click", CreditCardDemoMessage.TurnedCard())
        .children(
          CreditCardFront(h, { side }).children(
            h.span.class(
              "absolute start-[6%] top-[9%] text-[5cqw] leading-none font-semibold"
            ).children("Fernbank"),
            CreditCardChip(h),
            CreditCardNumber(h).children("0000 1234 5678 9010"),
            CreditCardDetails(h).children(
              h.span.children(shown === "" ? "YOUR NAME" : shown),
              h.span.class("shrink-0 tabular-nums").children("09/31")
            ),
            CreditCardNetwork(h)
          ),
          CreditCardBack(h, { side }).children(
            CreditCardCode(h).children(
              h.span.class("sr-only").children("Security code "),
              "000"
            ),
            h.span.class(
              "absolute inset-x-[6%] bottom-[10%] text-[3cqw] leading-snug opacity-80"
            ).children("A sample card. No bank will take it.")
          )
        ),
      h.div.class("grid gap-2").children(
        Label(h).attr("for", h.id("name")).children("Name on card"),
        Input.text(h, {
          input: InputControl(h).attrs({
            id: h.id("name"),
            autocomplete: "off",
            "aria-describedby": h.id("note")
          }),
          value: name,
          onChange: (name) => CreditCardDemoMessage.TypedName({ name })
        }),
        h.output.attr("id", h.id("note")).class("text-muted-foreground text-sm")
          .children(
            name.trim().length > LIMIT
              ? `A card has room for ${LIMIT} letters, so it will say ${shown}.`
              : "Press the card to turn it over."
          )
      )
    )
  }
})
