import { Effect, Schema } from "effect"
import { HttpClient, HttpClientResponse } from "effect/http"
import { Query } from "effect/ui"

export const Product = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  notes: Schema.String,
  pence: Schema.Number
})

export class ProductsUnavailable
  extends Schema.TaggedError<ProductsUnavailable>()("ProductsUnavailable", {})
{}

export class CartUnavailable
  extends Schema.TaggedError<CartUnavailable>()("CartUnavailable", {})
{}

export const CartTag = Query.Tag("cart")

export class ListProducts
  extends Query.Service<ListProducts>()("shop/ListProducts", {
    success: Schema.Array(Product),
    error: ProductsUnavailable,
    staleTime: "30 seconds"
  })
{
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const client = HttpClient.filterStatusOk(yield* HttpClient.HttpClient)

    return () =>
      client.get("/api/products").pipe(
        Effect.flatMap(
          HttpClientResponse.schemaBodyJson(Schema.Array(Product))
        ),
        Effect.mapError(() => new ProductsUnavailable())
      )
  }))
}

// AddToCart invalidates CartTag, so this refetches after each add.
export class GetCart extends Query.Service<GetCart>()("shop/GetCart", {
  success: Schema.Array(Schema.String),
  error: CartUnavailable,
  staleTime: "30 seconds",
  tags: [CartTag]
}) {
  static readonly layer = this.toLayer(Effect.gen(function*() {
    const client = HttpClient.filterStatusOk(yield* HttpClient.HttpClient)

    return () =>
      client.get("/api/cart").pipe(
        Effect.flatMap(
          HttpClientResponse.schemaBodyJson(Schema.Array(Schema.String))
        ),
        Effect.mapError(() => new CartUnavailable())
      )
  }))
}
