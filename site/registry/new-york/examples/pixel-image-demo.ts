import { Button } from "@/registry/new-york/ui/button"
import { PixelImage } from "@/registry/new-york/ui/pixel-image"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// A drawn harbour. In your app this is a URL.
const harbour = `data:image/svg+xml,${
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#1e3a8a"/><stop offset=".6" stop-color="#f472b6"/><stop offset="1" stop-color="#fdba74"/></linearGradient>
<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#fb923c"/><stop offset=".25" stop-color="#7c3aed"/><stop offset="1" stop-color="#172554"/></linearGradient>
</defs>
<rect width="400" height="230" fill="url(#sky)"/>
<circle cx="270" cy="196" r="38" fill="#fff7ed"/>
<path d="M0 210 L70 130 L120 178 L180 110 L250 200 L310 160 L400 214 V232 H0Z" fill="#4c1d95" opacity=".75"/>
<rect y="230" width="400" height="170" fill="url(#sea)"/>
<path d="M240 246h60M225 262h90M250 280h44M236 300h70" stroke="#ffedd5" stroke-width="4" stroke-linecap="round" opacity=".8"/>
<path d="M92 292h110l-20 30h-72z" fill="#0f172a"/>
<path d="M146 286V170l58 104h-58z" fill="#f8fafc"/><path d="M138 286V194l-40 80h40z" fill="#fecdd3"/>
<path d="M0 356q50-22 100 0t100 0 100 0 100 0v44H0z" fill="#0b1026"/>
</svg>`
  )
}`

// The same harbour with the lights out.
const night = harbour.replaceAll("%23f472b6", "%231e1b4b").replaceAll(
  "%23fdba74",
  "%23312e81"
)

const PixelImageDemoMessage = UiSchema.TaggedEnum({ ToggledPicture: {} })

export const PixelImageDemo = Html.component({
  name: "PixelImageDemo",
  model: Schema.Struct({ night: Schema.Boolean }),
  message: PixelImageDemoMessage
}).make({
  init: () => ({ night: false }),
  update: {
    ToggledPicture: ($) => $.evolve({ night: (dark) => !dark })
  },
  view: (h, model) =>
    h.div.class("flex w-full flex-col items-center gap-4").children(
      PixelImage(h, {
        props: {
          src: model.night ? night : harbour,
          alt: model.night
            ? "A sailing boat in a harbour at night"
            : "A sailing boat in a harbour at sunset",
          class: "max-w-80"
        }
      }),
      Button(h, { variant: "outline", size: "sm" })
        .on("click", PixelImageDemoMessage.ToggledPicture())
        .children("Another picture")
    )
})
