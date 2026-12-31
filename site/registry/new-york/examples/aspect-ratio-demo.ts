import { AspectRatio } from "@/registry/new-york/ui/aspect-ratio"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Format = Schema.Literals(["1:1", "4:3", "16:9", "21:9"])

const ratios = { "1:1": 1, "4:3": 4 / 3, "16:9": 16 / 9, "21:9": 21 / 9 }

const AspectRatioDemoMessage = UiSchema.TaggedEnum({
  ChoseFormat: { format: Format }
})

export const AspectRatioDemo = Html.component({
  name: "AspectRatioDemo",
  model: Schema.Struct({ format: Format }),
  message: AspectRatioDemoMessage
}).make({
  init: () => ({ format: "16:9" as const }),
  update: {
    ChoseFormat: ($, { format }) => $.evolve({ format: () => format })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col items-center gap-4").children(
      AspectRatio(h, { ratio: ratios[model.format], class: "rounded-xl" })
        .children(
          h.svg
            .attrs({
              viewBox: "0 0 400 400",
              preserveAspectRatio: "xMidYMid slice",
              role: "img",
              "aria-label": "A lighthouse at night"
            })
            .children(
              h.rect.attrs({ width: "400", height: "400", fill: "#1e1b4b" }),
              h.path.attrs({
                d: "M206 158 L400 96 V228 Z",
                fill: "#fde68a",
                "fill-opacity": "0.5"
              }),
              h.path.attrs({
                d: "M182 178 H218 L228 290 H172 Z",
                fill: "#f8fafc"
              }),
              h.path.attrs({
                d: "M179 210 H221 L223 236 H177 Z",
                fill: "#e11d48"
              }),
              h.path.attrs({
                d: "M184 178 V146 L200 132 L216 146 V178 Z",
                fill: "#fbbf24"
              }),
              h.path.attrs({
                d: "M0 296 Q100 262 200 286 T400 282 V400 H0 Z",
                fill: "#0f766e"
              }),
              h.path.attrs({
                d: "M0 330 Q100 312 200 330 T400 326 V400 H0 Z",
                fill: "#042f2e"
              })
            )
        ),
      h.div
        .class("flex gap-2")
        .attrs({ role: "group", "aria-label": "Format" })
        .children(
          ...Format.literals.map((format) =>
            Button(h, {
              variant: "outline",
              size: "sm",
              class:
                "aria-pressed:bg-muted dark:aria-pressed:bg-input tabular-nums"
            })
              .key(format)
              .attr("aria-pressed", model.format === format ? "true" : "false")
              .on("click", AspectRatioDemoMessage.ChoseFormat({ format }))
              .children(format)
          )
        )
    )
})
