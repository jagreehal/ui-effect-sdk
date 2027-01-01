// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/dialog"
import { Dialog, ImageZoom } from "@/registry/new-york/ui/image-zoom"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const stops = [
  ["Harbour", 60, 250],
  ["Fish Market", 170, 250],
  ["Old Mill", 280, 160],
  ["Castle Hill", 390, 160],
  ["Botanic Garden", 500, 70],
  ["Observatory", 600, 70]
] as const

// A map whose small print can only be read once it's large.
const map = `data:image/svg+xml,${
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="720" viewBox="0 0 660 360"><rect width="660" height="360" fill="#f5f0e6"/><path d="M0 290q160-40 330 0t330-20v90H0z" fill="#a5d3e0"/><path d="M420 0q-20 60 60 90t180-10V0z" fill="#c5dcb0"/><g stroke="#e0d6c3" stroke-width="5">${
      [40, 100, 160, 220, 280, 340, 400, 460, 520, 580, 640].map((x) =>
        `<path d="M${x} 0v280"/>`
      ).join("")
    }${
      [40, 100, 160, 220].map((y) => `<path d="M0 ${y}h660"/>`).join("")
    }</g><path d="${
      stops.map(([, x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`)
        .join(" ")
    }" fill="none" stroke="#b91c1c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>${
      stops.map(([name, x, y], index) =>
        `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#1c1917" stroke-width="3"/><text x="${
          x - 4
        }" y="${
          y + 20
        }" font-family="sans-serif" font-size="8" fill="#1c1917">${name}</text><text x="${
          x - 4
        }" y="${
          y + 29
        }" font-family="sans-serif" font-size="5" fill="#57534e">${
          index * 4
        } min from Harbour</text>`
      ).join("")
    }</svg>`
  )
}`

const ImageZoomDemoMessage = UiSchema.TaggedEnum({
  ToggledMap: { open: Schema.Boolean }
})

export const ImageZoomDemo = Html.component({
  name: "ImageZoomDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ImageZoomDemoMessage
}).make({
  init: () => ({ open: false }),
  update: {
    ToggledMap: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) =>
    h.figure.class("flex w-full max-w-sm flex-col gap-2").children(
      ImageZoom(h, { src: map, alt: "Map of the red tram line" }).pipe(
        Dialog.open(
          model.open,
          (open) => ImageZoomDemoMessage.ToggledMap({ open })
        )
      ),
      h.figcaption.class("text-muted-foreground text-sm").children(
        "The red tram line. Press it to read the times."
      )
    )
})
