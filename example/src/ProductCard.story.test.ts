import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { Story } from "effect/ui/testing"
import {
  AddToCart,
  ProductCard,
  ProductCardEvents,
  ProductCardMessage
} from "./ProductCard.ts"

const product = {
  id: "sencha",
  name: "Morning Sencha",
  notes: "Cut grass",
  pence: 950
}

describe("ProductCard", () => {
  it.effect("adds the clicked tea and tells the shop", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(ProductCard, { product })
      s.send(ProductCardMessage.ClickedAddToCart()).expectExact(AddToCart)
      assert.deepStrictEqual(s.pending[0]?.command.args, { id: "sencha" })
      s.resolve(AddToCart, ProductCardMessage.SucceededAddToCart())
      s.emitted(ProductCardEvents.Added({ id: "sencha" }))
    }))

  it.effect("says when the tea is sold out", () =>
    Effect.gen(function*() {
      const s = yield* Story.make(ProductCard, { product })
      s.send(ProductCardMessage.ClickedAddToCart())
      s.resolve(AddToCart, ProductCardMessage.SoldOut())
      assert.strictEqual(s.model.problem, "Sold out")
    }))
})
