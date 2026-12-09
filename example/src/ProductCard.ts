import { Effect, Schema } from "effect"
import { HttpClient, HttpClientRequest } from "effect/http"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CartTag, Product } from "./shop-api.ts"

export const ProductCardMessage = UiSchema.TaggedEnum({
  ClickedAddToCart: {},
  SucceededAddToCart: {},
  SoldOut: {},
  FailedAddToCart: {}
})

export const ProductCardEvents = UiSchema.TaggedEnum({
  Added: { id: Schema.String }
})

export class AddToCart extends Command.Service<AddToCart>()("shop/AddToCart", {
  args: { id: Schema.String },
  success: ProductCardMessage,
  invalidates: () => [CartTag]
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const client = yield* HttpClient.HttpClient

    return ({ id }) =>
      HttpClientRequest.post("/api/cart").pipe(
        HttpClientRequest.bodyJsonUnsafe({ id }),
        client.execute,
        Effect.match({
          onSuccess: ({ status }) => {
            if (status === 409) {
              return ProductCardMessage.SoldOut()
            }

            return status === 201
              ? ProductCardMessage.SucceededAddToCart()
              : ProductCardMessage.FailedAddToCart()
          },
          onFailure: () => ProductCardMessage.FailedAddToCart()
        })
      )
  }))
}

export const price = (pence: number): string => `£${(pence / 100).toFixed(2)}`

export const ProductCard = Html.component({
  name: "ProductCard",
  props: Schema.Struct({ product: Product }),
  model: Schema.Struct({ problem: Schema.String }),
  message: ProductCardMessage,
  events: ProductCardEvents
}).make({
  init: () => ({ problem: "" }),
  update: {
    ClickedAddToCart: ($) =>
      $.evolve({ problem: "" }).run(AddToCart.make({ id: $.props.product.id })),
    SucceededAddToCart: ($) =>
      $.emit(ProductCardEvents.Added({ id: $.props.product.id })),
    SoldOut: ($) => $.evolve({ problem: "Sold out" }),
    FailedAddToCart: ($) => $.evolve({ problem: "Couldn't add it. Try again." })
  },
  view: (h, model) =>
    h.article.class("card").children(
      h.h2(h.props.product.name),
      h.p(h.props.product.notes),
      h.p.class("price").children(price(h.props.product.pence)),
      h.button
        .attrs({
          type: "button",
          "aria-label": `Add ${h.props.product.name} to cart`
        })
        .disabled(h.isRunning(AddToCart))
        .on("click", ProductCardMessage.ClickedAddToCart())
        .children(h.isRunning(AddToCart) ? "Adding…" : "Add to cart"),
      model.problem !== "" && h.p.attr("role", "alert").children(model.problem)
    )
}).pipe(Component.provide(AddToCart.layer))
