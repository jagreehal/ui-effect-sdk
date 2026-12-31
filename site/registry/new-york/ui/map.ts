import { closeOnEscape } from "@/registry/new-york/lib/close-on-escape"
import { onDrag } from "@/registry/new-york/lib/drag"
import { Icon } from "@/registry/new-york/lib/icon"
import { MinusIcon, PlusIcon, XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Queue, Schema, Stream } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlMount } from "effect/ui/html"

// The map is one SVG drawing in its own units. For street tiles, longitude
// and latitude, put a library such as MapLibre in a Mount.

const MAX_ZOOM = 6
const STEP = 1.5

const MapMessage = UiSchema.TaggedEnum({
  Resized: { width: Schema.Number },
  /** From a pinch on a trackpad or Ctrl with the wheel. `x` and `y` are parts of the box, from 0 to 1. */
  Scrolled: { x: Schema.Number, y: Schema.Number, factor: Schema.Number },
  PressedMap: { pointer: Schema.Number, x: Schema.Number, y: Schema.Number },
  DraggedMap: { pointer: Schema.Number, x: Schema.Number, y: Schema.Number },
  ReleasedMap: { pointer: Schema.Number },
  PressedKey: { key: Schema.String },
  ClickedZoom: { factor: Schema.Number },
  ClickedMarker: { id: Schema.String },
  ClosedPopup: {}
})

const Marker = Html.ref("Map.marker", "button")

const WatchSurface = Mount.makeStream(
  "WatchSurface",
  {},
  (node: Element) =>
    Stream.merge(
      HtmlMount.size(node).pipe(
        Stream.map(({ width }) => MapMessage.Resized({ width }))
      ),
      Stream.callback<ReturnType<typeof MapMessage.Scrolled>>((queue) =>
        Effect.acquireRelease(
          Effect.sync(() => {
            const listen = (event: Event) => {
              // A plain wheel still scrolls the page.
              if (!(event instanceof WheelEvent) || !event.ctrlKey) {
                return
              }

              event.preventDefault()

              const box = node.getBoundingClientRect()

              Queue.offerUnsafe(
                queue,
                MapMessage.Scrolled({
                  x: (event.clientX - box.left) / box.width,
                  y: (event.clientY - box.top) / box.height,
                  factor: Math.exp(-event.deltaY / 100)
                })
              )
            }

            node.addEventListener("wheel", listen, { passive: false })

            return listen
          }),
          (listen) =>
            Effect.sync(() => {
              node.removeEventListener("wheel", listen)
            })
        )
      )
    )
)

/** Escape, heard after whatever is inside, so a menu there keeps its own. */
const WatchEscape = Mount.makeStream(
  "Map/WatchEscape",
  {},
  (node: Element) =>
    Stream.callback<ReturnType<typeof MapMessage.ClosedPopup>>((queue) => {
      const listen = (event: Event) => {
        if (event instanceof KeyboardEvent) {
          closeOnEscape(
            event,
            () => Queue.offerUnsafe(queue, MapMessage.ClosedPopup())
          )
        }
      }

      return Effect.acquireRelease(
        Effect.sync(() => {
          node.addEventListener("keydown", listen)
        }),
        () =>
          Effect.sync(() => {
            node.removeEventListener("keydown", listen)
          })
      )
    })
)

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value))

const keys = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "+",
  "=",
  "-",
  "Escape"
])

/**
 * A map you draw as SVG, in units of your own: `width` by `height`. It keeps
 * the view and the open popup; draw the parts below in its `view`:
 *
 * `Map(h, { props: { label: "Town map", width: 800, height: 500 }, view: (map) => MapRoot(h, map).children(MapSurface(h, map).children(shapes), MapMarker(h, map, { id: "pier", label: "Pier", x: 120, y: 340 })) })`
 *
 * Drag it, or focus it and press the arrows, + and -. A pinch on a trackpad
 * and Ctrl with the wheel zoom too.
 */
const TownMap = Html.component({
  name: "Map",
  props: Schema.Struct({
    label: Schema.String,
    width: Schema.Number,
    height: Schema.Number
  }),
  model: Schema.Struct({
    /** The top left corner of the view, in the map's units. */
    x: Schema.Number,
    y: Schema.Number,
    zoom: Schema.Number,
    /** The box's width in pixels. */
    size: Schema.Number,
    drag: Schema.NullOr(
      Schema.Struct({
        pointer: Schema.Number,
        x: Schema.Number,
        y: Schema.Number
      })
    ),
    open: Schema.NullOr(Schema.String)
  }),
  message: MapMessage
}).make({
  init: () => ({ x: 0, y: 0, zoom: 1, size: 1, drag: null, open: null }),
  update: ($, message) => {
    const { height, width } = $.props

    const { drag, open, size, x, y, zoom } = $.model

    // The view never leaves the map.
    const look = (view: {
      readonly x: number
      readonly y: number
      readonly zoom: number
    }) =>
      $.evolve({
        zoom: () => view.zoom,
        x: () => clamp(view.x, 0, width - width / view.zoom),
        y: () => clamp(view.y, 0, height - height / view.zoom)
      })

    /** Zooms, keeping the point at a part of the box under the pointer. */
    const zoomAt = (factor: number, partX = 0.5, partY = 0.5) => {
      const next = clamp(zoom * factor, 1, MAX_ZOOM)

      return look({
        zoom: next,
        x: x + partX * (width / zoom - width / next),
        y: y + partY * (height / zoom - height / next)
      })
    }

    const pan = (partX: number, partY: number) =>
      look({
        zoom,
        x: x + partX * width / zoom,
        y: y + partY * height / zoom
      })

    const close = () =>
      open === null
        ? $.model
        : $.evolve({ open: () => null }).run(
          HtmlCommand.focus(Marker.at(open), () => Component.noop)
        )

    return MapMessage.match(message, {
      Resized: ({ width }) => $.evolve({ size: () => Math.max(1, width) }),
      Scrolled: ({ factor, x, y }) => zoomAt(factor, x, y),
      // A second finger leaves the first one's drag alone.
      PressedMap: ({ pointer, x, y }) =>
        drag !== null && drag.pointer !== pointer
          ? $.model
          : $.evolve({ drag: () => ({ pointer, x, y }), open: () => null }),
      DraggedMap: (point) =>
        drag?.pointer !== point.pointer
          ? $.model
          : look({
            zoom,
            x: x - (point.x - drag.x) * width / zoom / size,
            y: y - (point.y - drag.y) * width / zoom / size
          }).evolve({
            drag: () => ({ pointer: point.pointer, x: point.x, y: point.y })
          }),
      ReleasedMap: ({ pointer }) =>
        drag?.pointer === pointer
          ? $.evolve({ drag: () => null })
          : $.model,
      PressedKey: ({ key }) => {
        switch (key) {
          case "ArrowUp":
            return pan(0, -0.2)
          case "ArrowDown":
            return pan(0, 0.2)
          case "ArrowLeft":
            return pan(-0.2, 0)
          case "ArrowRight":
            return pan(0.2, 0)
          case "-":
            return zoomAt(1 / STEP)
          case "Escape":
            return close()
          default:
            return zoomAt(STEP)
        }
      },
      ClickedZoom: ({ factor }) => zoomAt(factor),
      ClickedMarker: ({ id }) =>
        $.evolve({ open: (open) => open === id ? null : id }),
      ClosedPopup: close
    })
  },
  parts: (p, model) => {
    const { height, label, width } = p.props

    const { zoom } = model

    const zoomButton = (factor: number) =>
      p.part("button", (b) => {
        const stuck = factor > 1 ? zoom >= MAX_ZOOM : zoom <= 1

        return b
          .attrs({
            type: "button",
            "aria-label": factor > 1 ? "Zoom in" : "Zoom out",
            // Unlike `disabled`, this keeps the focus of who pressed it.
            "aria-disabled": stuck ? "true" : undefined
          })
          .on("click", MapMessage.ClickedZoom({ factor }))
      })

    return {
      open: model.open,
      zoom,
      width,
      height,
      /** Too small for a popup beside its marker. */
      narrow: model.size < 480,
      viewBox: `${model.x} ${model.y} ${width / zoom} ${height / zoom}`,
      /** Where a point of the map is in the box, in percent. */
      place: (x: number, y: number) => ({
        x: (x - model.x) * zoom / width * 100,
        y: (y - model.y) * zoom / height * 100
      }),
      surface: p.part("div", (b) =>
        onDrag(b, {
          active: model.drag !== null,
          press: ({ pointerId, x, y }) =>
            MapMessage.PressedMap({ pointer: pointerId, x, y }),
          move: ({ pointerId, x, y }) =>
            MapMessage.DraggedMap({ pointer: pointerId, x, y }),
          release: ({ pointerId }) =>
            MapMessage.ReleasedMap({ pointer: pointerId })
        }).attrs({
          role: "region",
          tabindex: "0",
          "aria-label": label,
          "data-dragging": model.drag === null ? undefined : ""
        })
          .onMount(WatchSurface())
          .on(
            "keydown",
            ({ alt, ctrl, key, meta }) =>
              // With no popup to close, Escape is a dialog's around the map.
              keys.has(key) && !alt && !ctrl && !meta &&
                (key !== "Escape" || model.open !== null)
                ? MapMessage.PressedKey({ key })
                : undefined,
            { preventDefault: true }
          )),
      marker: p.part("button", (b, id: string) =>
        b
          .ref(Marker.at(id))
          .attrs({
            type: "button",
            "aria-expanded": model.open === id ? "true" : "false",
            "aria-controls": model.open === id ? p.id("popup") : undefined
          })
          .on("click", MapMessage.ClickedMarker({ id }))
          .on(
            "keydown",
            ({ key }) =>
              key === "Escape" && model.open !== null
                ? MapMessage.ClosedPopup()
                : undefined,
            { preventDefault: true }
          )),
      popup: p.part("div", (b) => b.id(p.id("popup")).onMount(WatchEscape())),
      close: p.part(
        "button",
        (b) =>
          b.attrs({ type: "button", "aria-label": "Close" }).on(
            "click",
            MapMessage.ClosedPopup()
          )
      ),
      zoomIn: zoomButton(STEP),
      zoomOut: zoomButton(1 / STEP)
    }
  }
})

export { TownMap as Map }

export type MapParts = Component.Headless.Parts<typeof TownMap>

interface ClassOption {
  readonly class?: string | undefined
}

/** The map's frame, holding a `MapSurface`, then the markers and `MapControls`. */
export const MapRoot = <Msg>(
  h: Html.H<Msg>,
  map: MapParts,
  options: ClassOption = {}
) =>
  h.div
    .class(
      cn("relative w-full overflow-hidden rounded-xl border", options.class)
    )
    .style({ aspectRatio: `${map.width} / ${map.height}` })

/** The drawing: its children are SVG shapes, in the map's units. */
export const MapSurface = <Msg>(
  h: Html.H<Msg>,
  map: MapParts,
  options: ClassOption = {}
) =>
  h.svg
    .class("pointer-events-none block size-full")
    .attrs({ viewBox: map.viewBox, "aria-hidden": "true" })
    .forward((drawing) =>
      map.surface(
        h.div.class(
          cn(
            "focus-visible:after:border-ring focus-visible:after:ring-ring/50 absolute inset-0 cursor-grab touch-none outline-none select-none after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:border-2 focus-visible:after:ring-3 focus-visible:after:ring-inset data-dragging:cursor-grabbing",
            options.class
          )
        )
      ).children(drawing)
    )

/**
 * A dot on the map that opens a popup, with its name under it. Give the
 * popup's content as its children. Off the view, it's out of the tab order.
 */
export const MapMarker = <Msg>(
  h: Html.H<Msg>,
  map: MapParts,
  options: ClassOption & {
    readonly id: string
    readonly label: string
    readonly x: number
    readonly y: number
  }
) => {
  const place = map.place(options.x, options.y)

  const shown = place.x >= 0 && place.x <= 100 && place.y >= 0 &&
    place.y <= 100

  const open = shown && map.open === options.id

  const below = place.y < 50

  return map
    .popup(
      h.div.class(
        cn(
          "bg-popover text-popover-foreground ring-foreground/10 absolute z-20 rounded-lg p-3 text-sm shadow-md ring-1",
          map.narrow ? "inset-x-2" : "w-56",
          map.narrow && (below ? "bottom-2" : "top-2"),
          options.class
        )
      )
    )
    .attrs({ role: "group", "aria-label": options.label })
    .style(
      map.narrow ? {} : {
        left: `${place.x}%`,
        top: `${place.y}%`,
        // Shifted by as much as it is across, so it stays inside the frame.
        transform: `translate(-${place.x}%, ${
          below ? "1.75rem" : "calc(-100% - 1rem)"
        })`
      }
    )
    .forward((popup) =>
      h.div.key(options.id).class("contents").children(
        map
          .marker(
            h.button.class(
              "group/marker focus-visible:ring-ring/50 absolute z-10 grid size-7 -translate-1/2 place-items-center rounded-full outline-none focus-visible:ring-3 [&[hidden]]:hidden"
            ),
            options.id
          )
          .attrs({
            "aria-label": options.label,
            hidden: shown ? undefined : ""
          })
          .style({ left: `${place.x}%`, top: `${place.y}%` })
          .children(
            h.span.class(
              "bg-primary border-background group-hover/marker:scale-125 group-aria-expanded/marker:scale-125 size-4 rounded-full border-2 shadow-md transition-transform motion-reduce:transition-none"
            ),
            h.span
              .class(
                "bg-background/85 text-foreground pointer-events-none absolute top-full rounded px-1 text-[0.65rem] leading-4 font-medium whitespace-nowrap"
              )
              .children(options.label)
          ),
        open ? popup.key("popup") : null
      )
    )
}

/** Closes the popup it's in, and puts focus back on the marker. */
export const MapPopupClose = <Msg>(h: Html.H<Msg>, map: MapParts) =>
  map
    .close(
      Button(h, {
        variant: "ghost",
        size: "icon-xs",
        class: "absolute end-1.5 top-1.5"
      })
    )
    .children(Icon(h, XIcon))

/** The zoom buttons, in the bottom corner. */
export const MapControls = <Msg>(
  h: Html.H<Msg>,
  map: MapParts,
  options: ClassOption = {}
) =>
  h.div
    .class(
      cn("absolute end-2 bottom-2 z-10 flex flex-col gap-1", options.class)
    )
    .children(
      map
        .zoomIn(
          Button(h, {
            variant: "outline",
            size: "icon-sm",
            class: "dark:bg-background dark:hover:bg-muted"
          })
        )
        .children(Icon(h, PlusIcon)),
      map
        .zoomOut(
          Button(h, {
            variant: "outline",
            size: "icon-sm",
            class: "dark:bg-background dark:hover:bg-muted"
          })
        )
        .children(Icon(h, MinusIcon))
    )
