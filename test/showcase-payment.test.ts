import { assert, describe, it } from "@effect/vitest"
import { Story } from "effect/ui/testing"
import { Demo, Message } from "../site/src/demos/showcase-payment.ts"

// What each reference becomes, or undefined when it's refused. "ß" upper-cases
// to "SS", so 8 of them are too long.
const references = new Map([
  ["inv-0042", "INV-0042"],
  ["café", "CAFÉ"],
  ["straße", "STRASSE"],
  ["inv-00427", undefined],
  ["ßßßßßßßß", undefined]
])

// Once paid, the card's controls are disabled, so ui-sdk refuses an agent
// before update is asked. This asks update itself.
describe("the home page's payment card", () => {
  it("keeps its rules in every order of requests", () => {
    const { closed } = Story.explore(
      Demo,
      {},
      {
        messages: [
          Message.ChoseCurrency({ currency: "GBP" }),
          Message.ChoseCurrency({ currency: "EUR" }),
          ...[...references.keys()].map((reference) =>
            Message.WroteReference({ reference })
          ),
          Message.Reviewed({ open: true }),
          Message.Reviewed({ open: false }),
          Message.Paid()
        ],
        invariant: ({ model }) => {
          assert.strictEqual(model.reference, model.reference.toUpperCase())
          assert.isAtMost(model.reference.length, 8)
        },
        transition: ({ after, before, message }) => {
          if (before.status === "paid") {
            assert.deepStrictEqual(after, before, "nothing changes once paid")

            return
          }

          // The whole Model each request should leave, whatever the note says.
          const was = { ...before, note: after.note }

          assert.deepStrictEqual(
            after,
            Message.match(message, {
              ChoseCurrency: ({ currency }) => ({ ...was, currency }),
              WroteReference: ({ reference }) => ({
                ...was,
                reference: references.get(reference) ?? was.reference
              }),
              Reviewed: ({ open }) => ({
                ...was,
                status: open ? "reviewing" as const : "editing" as const
              }),
              Paid: () => ({ ...was, status: "paid" as const })
            })
          )
        },
        depth: 10
      }
    )

    // No order of these requests, however long, reaches a new state.
    assert.isTrue(closed)
  })
})
