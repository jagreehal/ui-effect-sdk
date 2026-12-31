import { assert, describe, it } from "@effect/vitest"
import { Story } from "effect/ui/testing"
import type { PaymentModel } from "./Payment.ts"
import { LIMIT, Payment, PaymentMessage } from "./Payment.ts"

// What each reference becomes, or undefined when it's refused. "ß" upper-cases
// to "SS", so 8 of them are too long.
const references = new Map([
  ["invoice1", "INVOICE1"],
  ["café", "CAFÉ"],
  ["straße", "STRASSE"],
  ["invoice12", undefined],
  ["ßßßßßßßß", undefined]
])

// What each amount becomes.
const amounts = new Map([[100, 100], [LIMIT, LIMIT], [LIMIT + 1, LIMIT]])

type Model = typeof PaymentModel.Type

// The whole Model each request should leave, before payment.
const expected = (
  before: Model,
  message: typeof PaymentMessage.Type
): Model =>
  PaymentMessage.match(message, {
    ChoseCurrency: ({ currency }) =>
      currency === "USD" && !before.usdAllowed
        ? before
        : { ...before, currency },
    ToggledUsd: ({ allowed }) => ({
      ...before,
      usdAllowed: allowed,
      currency: !allowed && before.currency === "USD" ? "GBP" : before.currency
    }),
    ChangedAmount: ({ amount }) => ({
      ...before,
      amount: amounts.get(amount) ?? before.amount
    }),
    ChangedReference: ({ reference }) => ({
      ...before,
      reference: references.get(reference) ?? before.reference
    }),
    ToggledReview: ({ open }) => ({
      ...before,
      status: open ? "reviewing" as const : "editing" as const
    }),
    Paid: () => ({ ...before, status: "paid" as const })
  })

// What a person or an agent can ask for, valid or not.
const messages = [
  PaymentMessage.Paid(),
  ...["mouse", "agent"].flatMap((source) => [
    PaymentMessage.ChoseCurrency({ currency: "GBP", source }),
    PaymentMessage.ChoseCurrency({ currency: "EUR", source }),
    PaymentMessage.ChoseCurrency({ currency: "USD", source }),
    PaymentMessage.ToggledUsd({ allowed: true, source }),
    PaymentMessage.ToggledUsd({ allowed: false, source }),
    ...[...amounts.keys()].map((amount) =>
      PaymentMessage.ChangedAmount({ amount, source })
    ),
    ...[...references.keys()].map((reference) =>
      PaymentMessage.ChangedReference({ reference, source })
    ),
    PaymentMessage.ToggledReview({ open: true, source }),
    PaymentMessage.ToggledReview({ open: false, source })
  ])
]

describe("Payment update", () => {
  it("keeps its rules in every order of requests", () => {
    const { closed } = Story.explore(
      Payment,
      {},
      {
        messages,
        invariant: ({ model }) => {
          assert.isTrue(
            model.currency !== "USD" || model.usdAllowed,
            "USD is on"
          )
          assert.isAtMost(model.amount, LIMIT)
          assert.strictEqual(model.reference, model.reference.toUpperCase())
          assert.isAtMost(model.reference.length, 8)
        },
        transition: ({ after, before, message }) => {
          assert.deepStrictEqual(
            after,
            before.status === "paid" ? before : expected(before, message)
          )
        },
        depth: 10
      }
    )

    // No order of these requests, however long, reaches a new state.
    assert.isTrue(closed)
  })
})
