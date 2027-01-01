import { Icon } from "@/registry/new-york/lib/icon"
import { HeartIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter
} from "@/registry/new-york/ui/card"
import { linkBoxClass, LinkOverlay } from "@/registry/new-york/ui/link-overlay"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LinkOverlayDemoMessage = UiSchema.TaggedEnum({
  ToggledSaved: {},
  AddedToBasket: {}
})

const stock = 2

export const LinkOverlayDemo = Html.component({
  name: "LinkOverlayDemo",
  model: Schema.Struct({
    saved: Schema.Boolean,
    basket: Schema.Number,
    note: Schema.String
  }),
  message: LinkOverlayDemoMessage
}).make({
  init: () => ({
    saved: false,
    basket: 0,
    note: "Press the card to follow its link."
  }),
  update: {
    ToggledSaved: ($) =>
      $.evolve({
        saved: (saved) => !saved,
        note: () => $.model.saved ? "Removed from saved." : "Saved for later."
      }),
    // Refused: there are only two lamps.
    AddedToBasket: ($) =>
      $.model.basket === stock
        ? $.evolve({ note: () => `Only ${stock} in stock, and you have both.` })
        : $.evolve({
          basket: (basket) => basket + 1,
          note: () => `${$.model.basket + 1} in your basket.`
        })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-xs flex-col items-center gap-4").children(
      Card(h, {
        class: `${linkBoxClass} hover:bg-muted/50 w-full pt-0 transition-colors`
      }).children(
        h.svg
          .class("block h-auto w-full")
          .attrs({ viewBox: "0 0 320 180", "aria-hidden": "true" })
          .children(
            h.rect.attrs({ width: "320", height: "180", fill: "#fde68a" }),
            h.rect.attrs({
              y: "140",
              width: "320",
              height: "40",
              fill: "#b45309"
            }),
            h.path.attrs({ d: "M128 40 H192 L212 92 H108 Z", fill: "#fffbeb" }),
            h.path.attrs({ d: "M156 92 H164 V134 H156 Z", fill: "#451a03" }),
            h.ellipse.attrs({
              cx: "160",
              cy: "140",
              rx: "34",
              ry: "8",
              fill: "#451a03"
            })
          ),
        h.div.class("absolute end-3 top-3").children(
          Button(h, {
            variant: "outline",
            size: "icon-sm",
            class: "bg-background dark:bg-background rounded-full"
          })
            .attrs({
              "aria-label": "Save Walnut lamp",
              "aria-pressed": model.saved ? "true" : "false"
            })
            .on("click", LinkOverlayDemoMessage.ToggledSaved())
            .children(
              Icon(h, HeartIcon, {
                class: model.saved ? "fill-current" : undefined
              })
            )
        ),
        CardContent(h).children(
          h.h3.class("text-base font-medium").children(
            LinkOverlay(h).attr("href", "#walnut-lamp").children("Walnut lamp")
          ),
          CardDescription(h).children(
            "Turned by hand, with a linen shade and a warm bulb."
          )
        ),
        CardFooter(h, { class: "justify-between" }).children(
          h.span.class("font-medium tabular-nums").children("$84"),
          Button(h, { size: "sm" })
            .on("click", LinkOverlayDemoMessage.AddedToBasket())
            .children("Add to basket")
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
