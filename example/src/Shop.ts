import { Layer, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger
} from "ui-effect-sdk/drawer"
import { price, ProductCard } from "./ProductCard.ts"
import { GetCart, ListProducts } from "./shop-api.ts"

export const ShopMessage = UiSchema.TaggedEnum({
  AddedToCart: { id: Schema.String },
  ToggledCart: { open: Schema.Boolean }
})

export const Shop = Html.component({
  name: "Shop",
  model: Schema.Struct({ cartOpen: Schema.Boolean }),
  message: ShopMessage,
  queries: {
    products: { query: ListProducts, args: () => ({}) },
    cart: { query: GetCart, args: () => ({}) }
  }
}).make({
  init: () => ({ cartOpen: false }),
  update: {
    AddedToCart: ($) => $.evolve({ cartOpen: true }),
    ToggledCart: ($, { open }) => $.evolve({ cartOpen: open })
  },
  view: (h, model) => {
    const products = AsyncResult.isSuccess(h.queries.products)
      ? h.queries.products.value
      : []

    const cart = AsyncResult.isSuccess(h.queries.cart)
      ? h.queries.cart.value
      : []

    const lines = cart.flatMap((id) => products.filter((p) => p.id === id))

    const summary = lines.length === 0
      ? "Nothing here yet."
      : `Total ${price(lines.reduce((sum, p) => sum + p.pence, 0))}`

    return h.main.class("shop").children(
      h.header(
        h.h1("Kettle Lane"),
        Drawer(h)
          .attr("side", "right")
          .pipe(
            Drawer.open(
              model.cartOpen,
              (open) => ShopMessage.ToggledCart({ open })
            )
          )
          .children(
            DrawerTrigger(h)(
              h.button.attr("type", "button").children(`Cart (${lines.length})`)
            ),
            DrawerBackdrop(h).attr("hidden", ""),
            DrawerContent(h).attr("hidden", "").children(
              DrawerTitle(h)("Your cart"),
              DrawerDescription(h)(
                AsyncResult.isFailure(h.queries.cart)
                  ? "We couldn't load your cart."
                  : summary
              ),
              h.ul(
                lines.map((p, i) =>
                  h.li.key(String(i)).children(
                    h.span(p.name),
                    h.span(price(p.pence))
                  )
                )
              ),
              DrawerClose(h)(h.button.attr("type", "button").children("Close"))
            )
          )
      ),
      AsyncResult.match(h.queries.products, {
        onInitial: () =>
          h.p.attr("role", "status").children("Putting the kettle on…"),
        onFailure: () =>
          h.p.attr("role", "alert").children("Sorry, we're closed."),
        onSuccess: ({ value }) =>
          h.section.class("grid").children(
            value.map((product) =>
              ProductCard(h, {
                key: product.id,
                props: { product },
                onEmit: { Added: ({ id }) => ShopMessage.AddedToCart({ id }) }
              })
            )
          )
      })
    )
  }
}).pipe(Component.provide(Layer.mergeAll(ListProducts.layer, GetCart.layer)))
