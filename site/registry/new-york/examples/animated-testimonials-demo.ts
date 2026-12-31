// Register the elements once, at your app's entry point: import "@ui-sdk/web/carousel"
import {
  AnimatedTestimonials,
  TestimonialsCarousel
} from "@/registry/new-york/ui/animated-testimonials"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"

const AnimatedTestimonialsDemoMessage = UiSchema.TaggedEnum({
  ShowedQuote: { page: Schema.Number },
  ToggledPlaying: { playing: Schema.Boolean },
  ChangedMotionPreference: { welcome: Schema.Boolean }
})

const people = [
  {
    name: "Ines Varela",
    role: "Harbour master, Tern Bay",
    quote:
      "We moved the berth schedule over in an afternoon. By Friday nobody asked where the whiteboard had gone.",
    colors: {
      sky: "#fdba74",
      hair: "#431407",
      skin: "#c2703d",
      top: "#9f1239"
    },
    hair: "M58 96 C48 40 84 26 104 28 C136 28 154 52 146 104 L146 140 H56 Z"
  },
  {
    name: "Tomasz Bielak",
    role: "Head baker, Early Loaf",
    quote:
      "I read it with flour on my hands at four in the morning, and I still never miss an order.",
    colors: {
      sky: "#7dd3fc",
      hair: "#78350f",
      skin: "#f0b48a",
      top: "#1e3a8a"
    },
    hair: "M62 86 C58 46 82 34 102 36 C128 34 144 52 140 86 Z"
  },
  {
    name: "Adaeze Nwosu",
    role: "Stage manager, The Lantern",
    quote:
      "Forty cues, one page and no surprises. The whole crew trusts it more than they trust me.",
    colors: {
      sky: "#c4b5fd",
      hair: "#1c1917",
      skin: "#7c4a2d",
      top: "#047857"
    },
    hair:
      "M46 92 C36 66 54 38 76 38 C84 22 118 20 128 38 C152 40 164 70 154 94 C150 112 50 112 46 92 Z"
  }
]

export const AnimatedTestimonialsDemo = Html.component({
  name: "AnimatedTestimonialsDemo",
  model: Schema.Struct({ page: Schema.Number, playing: Schema.Boolean }),
  message: AnimatedTestimonialsDemoMessage
}).make({
  init: () => ({ page: 1, playing: false }),
  update: {
    ShowedQuote: ($, { page }) => $.evolve({ page: () => page }),
    ToggledPlaying: ($, { playing }) => $.evolve({ playing: () => playing }),
    ChangedMotionPreference: ($, { welcome }) =>
      $.evolve({ playing: () => welcome })
  },
  // Plays by itself only for people who haven't asked for less motion.
  subscriptions: () => [
    HtmlSubscription.onMediaQuery(
      "(prefers-reduced-motion: no-preference)",
      (welcome) =>
        AnimatedTestimonialsDemoMessage.ChangedMotionPreference({ welcome })
    )
  ],
  view: (h, model) =>
    AnimatedTestimonials(h, {
      label: "Testimonials",
      page: model.page,
      playing: model.playing,
      testimonials: people.map(({ colors, hair, name, quote, role }) => ({
        name,
        role,
        quote,
        portrait: h.svg.attr("viewBox", "0 0 200 200").children(
          h.rect.attrs({ width: "200", height: "200", fill: colors.sky }),
          h.circle.attrs({
            cx: "150",
            cy: "50",
            r: "70",
            fill: "#fff",
            "fill-opacity": "0.2"
          }),
          h.path.attrs({ d: hair, fill: colors.hair }),
          h.path.attrs({ d: "M84 110 H118 V160 H84 Z", fill: colors.skin }),
          h.path.attrs({
            d: "M84 128 Q101 146 118 128 V138 Q101 154 84 138 Z",
            fill: "#000",
            "fill-opacity": "0.15"
          }),
          h.ellipse.attrs({
            cx: "101",
            cy: "92",
            rx: "33",
            ry: "42",
            fill: colors.skin
          }),
          h.path.attrs({
            d: "M67 84 C70 52 132 50 135 84 C120 70 92 66 67 84 Z",
            fill: colors.hair
          }),
          h.path.attrs({
            d: "M26 200 C28 158 70 148 84 148 Q101 168 118 148 C134 148 174 158 176 200 Z",
            fill: colors.top
          })
        )
      }))
    }).pipe(
      TestimonialsCarousel.page(
        model.page,
        (page) => AnimatedTestimonialsDemoMessage.ShowedQuote({ page })
      ),
      TestimonialsCarousel.playing(
        model.playing,
        (playing) => AnimatedTestimonialsDemoMessage.ToggledPlaying({ playing })
      )
    )
})
