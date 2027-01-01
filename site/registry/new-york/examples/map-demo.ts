import { Button } from "@/registry/new-york/ui/button"
import {
  Map as TownMap,
  MapControls,
  MapMarker,
  MapPopupClose,
  MapRoot,
  MapSurface
} from "@/registry/new-york/ui/map"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const LIMIT = 3

const places = [
  {
    id: "bakery",
    name: "Tide Bakery",
    about: "Rye loaves until they run out.",
    x: 290,
    y: 170,
    open: true
  },
  {
    id: "library",
    name: "Old Library",
    about: "Reading room with a view of the park.",
    x: 520,
    y: 120,
    open: true
  },
  {
    id: "ferry",
    name: "Ferry Steps",
    about: "Boats every half hour.",
    x: 400,
    y: 330,
    open: true
  },
  {
    id: "glasshouse",
    name: "Glasshouse",
    about: "Ferns, and a small café.",
    x: 670,
    y: 235,
    open: true
  },
  {
    id: "lighthouse",
    name: "Lighthouse",
    about: "Closed for painting this spring.",
    x: 130,
    y: 480,
    open: false
  }
]

const place = (id: string) => places.find((place) => place.id === id)

const nameOf = (id: string) => place(id)?.name ?? id

// The invented town of Port Ellery: streets, wide ones first.
const avenues = [
  "M-10 210 L230 215 L470 200 L810 170",
  "M340 -10 L350 120 L380 260 L400 330",
  "M590 -10 L600 180 L640 330 L810 390"
]

const streets = [
  "M-10 110 L340 105 L595 90 L810 80",
  "M120 -10 L130 212 L150 330",
  "M230 -10 L240 215 L265 300",
  "M460 -10 L470 200 L500 330",
  "M700 -10 L710 178",
  "M150 160 L470 150",
  "M390 270 L620 265",
  "M20 270 L260 275",
  "M620 265 L810 280"
]

const MapDemoMessage = UiSchema.TaggedEnum({
  ToggledStop: { id: Schema.String }
})

export const MapDemo = Html.component({
  name: "MapDemo",
  model: Schema.Struct({
    stops: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: MapDemoMessage
}).make({
  init: () => ({
    stops: ["bakery"],
    note: `Press a place to add it to your walk, up to ${LIMIT} stops.`
  }),
  update: {
    ToggledStop: ($, { id }) => {
      const { stops } = $.model

      if (stops.includes(id)) {
        return $.evolve({
          stops: () => stops.filter((stop) => stop !== id),
          note: () => `${nameOf(id)} is off the walk.`
        })
      }

      // Refused: nothing to see there.
      if (place(id)?.open !== true) {
        return $.evolve({
          note: () => `${nameOf(id)} is closed, so it wasn't added.`
        })
      }

      // Refused: the walk has to fit an afternoon.
      if (stops.length >= LIMIT) {
        return $.evolve({
          note: () =>
            `A walk has ${LIMIT} stops at most. Take one off to add ${
              nameOf(id)
            }.`
        })
      }

      return $.evolve({
        stops: () => [...stops, id],
        note: () =>
          `Walk: ${[...stops, id].map((stop) => nameOf(stop)).join(", ")}.`
      })
    }
  },
  view: (h, model) =>
    h.div.class("flex w-full flex-col gap-3").children(
      TownMap(h, {
        props: { label: "Map of Port Ellery", width: 800, height: 560 },
        view: (map) =>
          MapRoot(h, map).children(
            MapSurface(h, map).children(
              h.rect.class("fill-stone-100 dark:fill-stone-900").attrs({
                width: "800",
                height: "560"
              }),
              h.path.class("fill-emerald-200/70 dark:fill-emerald-900/50")
                .attr("d", "M606 184 L710 178 L810 172 L810 278 L628 264 Z"),
              h.path.class("fill-emerald-200/70 dark:fill-emerald-900/50")
                .attr("d", "M476 20 L584 16 L590 84 L478 94 Z"),
              h.g
                .class("stroke-white dark:stroke-stone-700 fill-none")
                .attrs({
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
                .children(
                  streets.map((d) =>
                    h.path.key(d).attrs({ d, "stroke-width": "6" })
                  ),
                  avenues.map((d) =>
                    h.path.key(d).attrs({ d, "stroke-width": "12" })
                  )
                ),
              h.path.class("fill-sky-200 dark:fill-sky-950").attr(
                "d",
                "M-10 350 C80 320 150 330 260 325 C330 322 350 350 400 340 C470 326 520 350 600 370 C690 392 740 420 810 415 L810 570 L-10 570 Z"
              ),
              // The spit of land the lighthouse is on.
              h.path.class("fill-stone-100 dark:fill-stone-900").attr(
                "d",
                "M60 325 C80 390 70 440 100 500 C120 530 165 525 165 490 C160 430 130 380 135 324 Z"
              ),
              h.g
                .class(
                  "fill-stone-600 dark:fill-stone-400 text-[13px] max-sm:text-[24px] font-medium"
                )
                .children(
                  h.svgText.attrs({ x: "30", y: "70" }).children("OLD TOWN"),
                  h.svgText.attrs({ x: "690", y: "214" }).children(
                    "FERN PARK"
                  ),
                  h.svgText.class("italic").attrs({ x: "430", y: "470" })
                    .children("Ellery Bay")
                ),
              model.stops.length < 2
                ? null
                : h.polyline
                  .key("walk")
                  .class("stroke-primary fill-none")
                  .attrs({
                    points: model.stops.flatMap((id) => {
                      const stop = place(id)

                      return stop === undefined ? [] : [`${stop.x},${stop.y}`]
                    }).join(" "),
                    "stroke-width": String(4 / map.zoom),
                    "stroke-dasharray": `${8 / map.zoom} ${8 / map.zoom}`,
                    "stroke-linecap": "round"
                  })
            ),
            places.map(({ about, id, name, x, y }) =>
              MapMarker(h, map, { id, label: name, x, y }).children(
                h.p.class("pe-6 font-medium").children(name),
                h.p.class("text-muted-foreground mt-1").children(about),
                Button(h, { size: "sm", class: "mt-2" })
                  .on("click", MapDemoMessage.ToggledStop({ id }))
                  .children(
                    model.stops.includes(id)
                      ? "Take off the walk"
                      : "Add to the walk"
                  ),
                MapPopupClose(h, map)
              )
            ),
            MapControls(h, map)
          )
      }),
      h.output.class("text-muted-foreground px-1 text-sm").children(model.note)
    )
})
