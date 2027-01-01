import { onDrag } from "@/registry/new-york/lib/drag"
import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  LockIcon,
  MinusIcon,
  PlusIcon,
  XIcon
} from "@/registry/new-york/lib/icons"
import {
  LockOpenIcon,
  MaximizeIcon,
  PauseIcon,
  PlayIcon
} from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Array as Arr, Effect, Option, Queue, Schema, Stream } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlMount } from "effect/ui/html"

// Every node is one size, so a link's ends follow from `x` and `y` alone.
const WIDTH = 180
const HEIGHT = 112

const MIN_ZOOM = 0.3
const MAX_ZOOM = 2

export const CanvasNode = Schema.Struct({
  id: Schema.String,
  x: Schema.Number,
  y: Schema.Number,
  title: Schema.String,
  description: Schema.String,
  footer: Schema.String,
  /** Which sides take links: `start` only has an output, `end` only an input. */
  place: Schema.Literals(["start", "middle", "end"])
})

export const CanvasEdge = Schema.Struct({
  source: Schema.String,
  target: Schema.String,
  /** `active` runs a dot along the link, and `pending` dashes it. */
  kind: Schema.Literals(["plain", "active", "pending"])
})

type Node = typeof CanvasNode.Type

/** Nothing on the board changes until your `update` puts it in `nodes` or `edges`. */
export const CanvasEvents = UiSchema.TaggedEnum({
  Moved: { id: Schema.String, x: Schema.Number, y: Schema.Number },
  Connected: { source: Schema.String, target: Schema.String },
  Deleted: { id: Schema.String },
  Disconnected: { source: Schema.String, target: Schema.String }
})

const Point = Schema.Struct({ x: Schema.Number, y: Schema.Number })

type Point = typeof Point.Type

const View = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  zoom: Schema.Number
})

type View = typeof View.Type

/** What the pointer is doing while it's down, from where it went down. */
const Press = UiSchema.TaggedEnum({
  Panning: { pointerId: Schema.Number, from: Point, view: Point },
  Dragging: {
    pointerId: Schema.Number,
    from: Point,
    id: Schema.String,
    node: Point,
    moved: Schema.Boolean
  }
})

/** A link being drawn: pulled by a pointer, or waiting for an input once pressed and let go. */
const Wire = UiSchema.TaggedEnum({
  Waiting: { source: Schema.String },
  Pulling: {
    source: Schema.String,
    pointerId: Schema.Number,
    from: Point,
    end: Point,
    phase: Schema.Literals(["pressed", "dragging", "cancelling"])
  }
})

const CanvasMessage = UiSchema.TaggedEnum({
  Resized: { width: Schema.Number, height: Schema.Number },
  ZoomedBy: { factor: Schema.Number, at: Schema.NullOr(Point) },
  PannedBy: { by: Point },
  PressedBoard: { pointerId: Schema.Number, at: Point },
  PressedNode: { pointerId: Schema.Number, id: Schema.String, at: Point },
  MovedPointer: { pointerId: Schema.Number, at: Point },
  ReleasedPointer: { pointerId: Schema.Number },
  NudgedNode: { id: Schema.String, by: Point },
  ToggledNode: { id: Schema.String },
  PressedOutput: { pointerId: Schema.Number, id: Schema.String, at: Point },
  PulledWire: { pointerId: Schema.Number, at: Point },
  ReleasedWire: { pointerId: Schema.Number },
  CancelledWire: { pointerId: Schema.Number },
  ActivatedOutput: { id: Schema.String },
  ClickedInput: { id: Schema.String },
  ClickedDelete: { id: Schema.String },
  ClickedCut: { source: Schema.String, target: Schema.String },
  PressedEscape: {},
  ClickedFit: {},
  ToggledLock: {},
  ToggledFlow: {}
})

const Board = Html.ref("Canvas.board", "div")

/** The board's size, and the wheel with Ctrl or Cmd, which is also a trackpad's pinch. A plain wheel scrolls the page. */
const WatchBoard = Mount.makeStream(
  "WatchBoard",
  {},
  (board: HTMLElement) =>
    Stream.merge(
      HtmlMount.size(board).pipe(
        Stream.map((size) => CanvasMessage.Resized(size))
      ),
      Stream.callback<typeof CanvasMessage.Type>((queue) =>
        Effect.acquireRelease(
          Effect.sync(() => {
            const onWheel = (event: WheelEvent) => {
              if (!event.ctrlKey && !event.metaKey) {
                return
              }

              event.preventDefault()

              const box = board.getBoundingClientRect()

              Queue.offerUnsafe(
                queue,
                CanvasMessage.ZoomedBy({
                  factor: Math.exp(-event.deltaY / 200),
                  at: { x: event.clientX - box.x, y: event.clientY - box.y }
                })
              )
            }

            board.addEventListener("wheel", onWheel, { passive: false })

            return onWheel
          }),
          (onWheel) =>
            Effect.sync(() => board.removeEventListener("wheel", onWheel))
        )
      )
    )
)

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

const input = (node: Point): Point => ({ x: node.x, y: node.y + HEIGHT / 2 })

const output = (node: Point): Point => ({
  x: node.x + WIDTH,
  y: node.y + HEIGHT / 2
})

/** Every node in view, no larger than life. */
const fit = (
  nodes: ReadonlyArray<Node>,
  size: { readonly width: number; readonly height: number }
): View => {
  if (nodes.length === 0) {
    return { x: 0, y: 0, zoom: 1 }
  }

  const left = Math.min(...nodes.map(({ x }) => x))
  const top = Math.min(...nodes.map(({ y }) => y))
  const width = Math.max(...nodes.map(({ x }) => x)) + WIDTH - left
  const height = Math.max(...nodes.map(({ y }) => y)) + HEIGHT - top

  const zoom = clamp(
    Math.min((size.width - 48) / width, (size.height - 120) / height),
    MIN_ZOOM,
    1
  )

  return {
    x: (size.width - width * zoom) / 2 - left * zoom,
    y: (size.height - height * zoom) / 2 - top * zoom,
    zoom
  }
}

const linkPath = (from: Point, to: Point) => {
  const bend = Math.max(32, Math.abs(to.x - from.x) / 2)

  return `M${from.x} ${from.y} C${from.x + bend} ${from.y} ${
    to.x - bend
  } ${to.y} ${to.x} ${to.y}`
}

const arrows = new Map([
  ["ArrowLeft", { x: -10, y: 0 }],
  ["ArrowRight", { x: 10, y: 0 }],
  ["ArrowUp", { x: 0, y: -10 }],
  ["ArrowDown", { x: 0, y: 10 }]
])

const zoomIn = CanvasMessage.ZoomedBy({ factor: 1.25, at: null })
const zoomOut = CanvasMessage.ZoomedBy({ factor: 0.8, at: null })

const viewKeys = new Map<string, typeof CanvasMessage.Type>([
  ["+", zoomIn],
  ["=", zoomIn],
  ["-", zoomOut],
  ["0", CanvasMessage.ClickedFit()],
  ["Escape", CanvasMessage.PressedEscape()]
])

const times = ({ x, y }: Point, factor: number): Point => ({
  x: x * factor,
  y: y * factor
})

const boardKey = ({ key, shift }: Html.KeyPayload) => {
  const arrow = arrows.get(key)

  return arrow === undefined
    ? viewKeys.get(key)
    : CanvasMessage.PannedBy({ by: times(arrow, shift ? -20 : -4) })
}

const nodeKey = (id: string, { key, shift }: Html.KeyPayload) => {
  const arrow = arrows.get(key)

  if (arrow !== undefined) {
    return CanvasMessage.NudgedNode({ id, by: times(arrow, shift ? 5 : 1) })
  }

  if (key === "Enter" || key === " ") {
    return CanvasMessage.ToggledNode({ id })
  }

  return key === "Delete" || key === "Backspace"
    ? CanvasMessage.ClickedDelete({ id })
    : viewKeys.get(key)
}

const port =
  "bg-background border-muted-foreground hover:border-primary focus-visible:border-primary focus-visible:ring-ring/50 absolute size-3 rounded-full border-2 outline-none before:absolute before:-inset-2.5 before:content-[''] focus-visible:ring-3"

const control = (
  h: Html.H<typeof CanvasMessage.Type>,
  { icon, message, name }: {
    readonly icon: IconData
    readonly name: string
    readonly message: typeof CanvasMessage.Type
  }
) =>
  Button(h, { variant: "ghost", size: "icon-sm" })
    .key(name)
    .attrs({ "aria-label": name, title: name })
    .on("click", message)
    .children(Icon(h, icon))

const viewControls = (
  h: Html.H<typeof CanvasMessage.Type>,
  { flowing, flows, locked }: {
    readonly locked: boolean
    readonly flowing: boolean
    readonly flows: boolean
  }
) =>
  h.div
    .attrs({ role: "group", "aria-label": "View" })
    .class(
      "bg-card absolute start-3 bottom-3 flex rounded-lg border p-0.5 shadow-xs"
    )
    .children(
      control(h, { icon: PlusIcon, name: "Zoom in", message: zoomIn }),
      control(h, { icon: MinusIcon, name: "Zoom out", message: zoomOut }),
      control(h, {
        icon: MaximizeIcon,
        name: "Fit view",
        message: CanvasMessage.ClickedFit()
      }),
      control(h, {
        icon: locked ? LockIcon : LockOpenIcon,
        name: locked ? "Unlock the nodes" : "Lock the nodes",
        message: CanvasMessage.ToggledLock()
      }),
      flows &&
        control(h, {
          icon: flowing ? PauseIcon : PlayIcon,
          name: flowing ? "Pause the links" : "Play the links",
          message: CanvasMessage.ToggledFlow()
        })
    )

/** The dot a link ends at. While one is being made, it takes a press or Enter. */
const inputPort = (
  h: Html.H<typeof CanvasMessage.Type>,
  node: Node,
  waiting: boolean
) =>
  h.button
    .key(`${node.id} input`)
    .attrs({
      type: "button",
      "aria-label": `${node.title}: input`,
      tabindex: waiting ? "0" : "-1"
    })
    .class(cn(port, waiting && "border-primary bg-primary"))
    .style({
      left: `${input(node).x - 6}px`,
      top: `${input(node).y - 6}px`
    })
    // Its own press, so the board doesn't take it for a pan.
    .on("pointerdown", () => undefined)
    .on(
      "click",
      () => waiting ? CanvasMessage.ClickedInput({ id: node.id }) : undefined
    )

/** The dot a link starts from: drag it to an input, or press Enter on each. */
const outputPort = (
  h: Html.H<typeof CanvasMessage.Type>,
  node: Node,
  linking: "no" | "this" | "other"
) =>
  onDrag(h.button, {
    active: linking !== "no",
    press: ({ pointerId, x, y }) =>
      CanvasMessage.PressedOutput({ pointerId, id: node.id, at: { x, y } }),
    move: ({ pointerId, x, y }) =>
      CanvasMessage.PulledWire({ pointerId, at: { x, y } }),
    release: ({ pointerId }) => CanvasMessage.ReleasedWire({ pointerId }),
    cancel: ({ pointerId }) => CanvasMessage.CancelledWire({ pointerId })
  })
    .key(`${node.id} output`)
    .attrs({
      type: "button",
      "aria-label": `${node.title}: output`,
      "aria-pressed": linking === "this" ? "true" : "false"
    })
    .class(
      cn(
        port,
        "cursor-crosshair touch-none",
        linking === "this" && "border-primary bg-primary"
      )
    )
    .style({
      left: `${output(node).x - 6}px`,
      top: `${output(node).y - 6}px`
    })
    // The pointer's own click was handled as it went up.
    .on("click", ({ clickCount }) =>
      clickCount === 0
        ? CanvasMessage.ActivatedOutput({ id: node.id })
        : undefined)

const nodeCard = (
  h: Html.H<typeof CanvasMessage.Type>,
  node: Node,
  { chosen, dragging, locked }: {
    readonly chosen: boolean
    readonly dragging: boolean
    readonly locked: boolean
  }
) =>
  onDrag(h.div, {
    active: dragging,
    press: ({ pointerId, x, y }) =>
      CanvasMessage.PressedNode({ pointerId, id: node.id, at: { x, y } }),
    move: ({ pointerId, x, y }) =>
      CanvasMessage.MovedPointer({ pointerId, at: { x, y } }),
    release: ({ pointerId }) => CanvasMessage.ReleasedPointer({ pointerId })
  })
    .key(node.id)
    .attrs({
      role: "group",
      tabindex: "0",
      "aria-roledescription": "node",
      "aria-label": chosen ? `${node.title}, selected` : node.title
    })
    .class(
      cn(
        "bg-card text-card-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute flex flex-col overflow-hidden rounded-lg border text-start text-xs shadow-xs outline-none focus-visible:ring-3",
        !locked && "cursor-move",
        chosen && "border-primary ring-primary/30 ring-2"
      )
    )
    .style({
      left: `${node.x}px`,
      top: `${node.y}px`,
      width: `${WIDTH}px`,
      height: `${HEIGHT}px`
    })
    .children(
      h.p.class("bg-muted/50 truncate border-b px-3 py-1.5 text-sm font-medium")
        .children(node.title),
      h.p.class("line-clamp-2 flex-1 px-3 py-1.5").children(node.description),
      h.p.class("text-muted-foreground truncate border-t px-3 py-1")
        .children(node.footer)
    )

const deleteButton = (h: Html.H<typeof CanvasMessage.Type>, node: Node) =>
  Button(h, {
    variant: "outline",
    size: "xs",
    class: "absolute -translate-y-[calc(100%+8px)] shadow-xs"
  })
    .key(`${node.id} delete`)
    .style({ left: `${node.x}px`, top: `${node.y}px` })
    .attr("aria-label", `Delete ${node.title}`)
    .on("pointerdown", () => undefined)
    .on("click", CanvasMessage.ClickedDelete({ id: node.id }))
    .children(Icon(h, XIcon), "Delete")

/** An edge with its nodes, and the path between them. */
interface Link {
  readonly source: Node
  readonly target: Node
  readonly kind: typeof CanvasEdge.Type["kind"]
  readonly d: string
}

const pulledPath = (wire: typeof Wire.Type | null, from: Node | undefined) =>
  wire?._tag === "Pulling" && wire.phase === "dragging" && from !== undefined
    ? linkPath(output(from), wire.end)
    : undefined

/** Every link, and the path of the one being pulled. */
const linkLayer = (
  h: Html.H<typeof CanvasMessage.Type>,
  links: ReadonlyArray<Link>,
  { flowing, pulled }: {
    readonly flowing: boolean
    readonly pulled: string | undefined
  }
) =>
  h.svg.attr("aria-hidden", "true").class(
    "text-muted-foreground pointer-events-none absolute start-0 top-0 size-px overflow-visible"
  ).children(
    ...links.map(({ d, kind, source, target }) =>
      h.g.key(`${source.id} ${target.id}`).children(
        h.path.attrs({
          d,
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.5",
          "stroke-dasharray": kind === "pending" ? "5 5" : undefined
        }),
        kind === "active" &&
          h.circle.attrs({ r: "4" }).class(
            cn(
              "fill-primary animate-[canvas-flow_2.4s_linear_infinite] motion-reduce:animate-none motion-reduce:[offset-distance:50%]",
              !flowing && "[animation-play-state:paused]"
            )
          ).style({ offsetPath: `path("${d}")` })
      )
    ),
    pulled !== undefined &&
      h.path.key("wire").class("text-primary").attrs({
        d: pulled,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2"
      })
  )

/** Removes a link, from its middle. It shows by itself while `near` the selected node. */
const cutButton = (
  h: Html.H<typeof CanvasMessage.Type>,
  { source, target }: Link,
  near: boolean
) => {
  const from = output(source)
  const to = input(target)

  return Button(h, {
    variant: "outline",
    size: "icon-xs",
    class: cn(
      "bg-background dark:bg-background absolute size-5 -translate-1/2 rounded-full p-0 opacity-0 hover:opacity-100 focus-visible:opacity-100 active:not-aria-[haspopup]:-translate-y-1/2",
      near && "opacity-100"
    )
  })
    .key(`${source.id} ${target.id} cut`)
    .attr(
      "aria-label",
      `Remove the link from ${source.title} to ${target.title}`
    )
    .style({
      left: `${(from.x + to.x) / 2}px`,
      top: `${(from.y + to.y) / 2}px`
    })
    .on("pointerdown", () => undefined)
    .on(
      "click",
      CanvasMessage.ClickedCut({ source: source.id, target: target.id })
    )
    .children(Icon(h, XIcon))
}

/**
 * A board of nodes people drag, link, pan and zoom. The nodes and links are
 * yours: each change comes as an event, and your `update` decides.
 *
 * `Canvas(h, { props: { label: "Workflow", nodes: model.nodes, edges: model.edges }, onEmit: { Moved: ({ id, x, y }) => Message.MovedNode({ id, x, y }), Connected: ({ source, target }) => Message.Connected({ source, target }), Deleted: ({ id }) => Message.DeletedNode({ id }), Disconnected: ({ source, target }) => Message.Disconnected({ source, target }) } })`
 *
 * Keys: the arrows move a node (Shift for further) or pan the board, Enter
 * selects a node or starts and ends a link, Delete removes a node, + - and 0
 * zoom and fit, Escape lets go.
 */
export const Canvas = Html.component({
  name: "Canvas",
  props: Schema.Struct({
    label: Schema.String,
    nodes: Schema.Array(CanvasNode),
    edges: Schema.Array(CanvasEdge),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    view: View,
    // `null` until the board is on the page and measured.
    size: Schema.NullOr(
      Schema.Struct({ width: Schema.Number, height: Schema.Number })
    ),
    selected: Schema.NullOr(Schema.String),
    press: Schema.NullOr(Press),
    wire: Schema.NullOr(Wire),
    locked: Schema.Boolean,
    flowing: Schema.Boolean
  }),
  message: CanvasMessage,
  events: CanvasEvents
}).make({
  init: () => ({
    view: { x: 0, y: 0, zoom: 1 },
    size: null,
    selected: null,
    press: null,
    wire: null,
    locked: false,
    flowing: true
  }),
  update: ($, message) => {
    const { locked, press, size, view, wire } = $.model
    const { nodes } = $.props
    const nodeAt = (id: string) => nodes.find((node) => node.id === id)

    // Another finger or pen is down, on something that's still here.
    const busy = (pointerId: number) => {
      const dragged = press?._tag === "Dragging" ? press.id : undefined
      const gone = dragged !== undefined && nodeAt(dragged) === undefined
      const pressing = gone ? undefined : press?.pointerId

      const linking =
        wire?._tag === "Pulling" && nodeAt(wire.source) !== undefined
          ? wire.pointerId
          : undefined

      return [pressing, linking].some((other) =>
        other !== undefined && other !== pointerId
      )
    }

    const connect = (target: string) =>
      wire === null
        ? $.model
        : $.evolve({ wire: () => null }).emit(
          CanvasEvents.Connected({ source: wire.source, target })
        )

    return CanvasMessage.match(message, {
      // A hidden board measures nothing, so wait for a real size to fit.
      Resized: ({ height, width }) =>
        width === 0 ? $.model : $.evolve({
          size: () => ({ width, height }),
          view: (view) => size === null ? fit(nodes, { width, height }) : view
        }),
      ZoomedBy: ({ at, factor }) => {
        const zoom = clamp(view.zoom * factor, MIN_ZOOM, MAX_ZOOM)
        const by = zoom / view.zoom

        const { x, y } = at ??
          { x: (size?.width ?? 0) / 2, y: (size?.height ?? 0) / 2 }

        return $.evolve({
          view: () => ({
            x: x - (x - view.x) * by,
            y: y - (y - view.y) * by,
            zoom
          })
        })
      },
      PannedBy: ({ by }) =>
        $.evolve({
          view: () => ({ ...view, x: view.x + by.x, y: view.y + by.y })
        }),
      PressedBoard: ({ at, pointerId }) =>
        busy(pointerId) ? $.model : $.evolve({
          selected: () => null,
          wire: () => null,
          press: () =>
            Press.Panning({
              pointerId,
              from: at,
              view: { x: view.x, y: view.y }
            })
        }),
      PressedNode: ({ at, id, pointerId }) => {
        const node = nodeAt(id)

        return node === undefined || locked || busy(pointerId)
          ? $.model
          : $.evolve({
            press: () =>
              Press.Dragging({
                pointerId,
                from: at,
                id,
                node: { x: node.x, y: node.y },
                moved: false
              })
          })
      },
      MovedPointer: ({ at, pointerId }) => {
        if (press?.pointerId !== pointerId) {
          return $.model
        }

        const by = { x: at.x - press.from.x, y: at.y - press.from.y }

        if (press._tag === "Panning") {
          return $.evolve({
            view: () => ({
              ...view,
              x: press.view.x + by.x,
              y: press.view.y + by.y
            })
          })
        }

        // A hand that shakes a little is still a click.
        return !press.moved && Math.hypot(by.x, by.y) < 4
          ? $.model
          : $.evolve({ press: () => ({ ...press, moved: true }) }).emit(
            CanvasEvents.Moved({
              id: press.id,
              x: Math.round(press.node.x + by.x / view.zoom),
              y: Math.round(press.node.y + by.y / view.zoom)
            })
          )
      },
      ReleasedPointer: ({ pointerId }) => {
        if (press?.pointerId !== pointerId) {
          return $.model
        }

        return press._tag === "Dragging" && !press.moved
          ? $.evolve({ press: () => null, selected: () => press.id })
          : $.evolve({ press: () => null })
      },
      NudgedNode: ({ by, id }) => {
        const node = nodeAt(id)

        return node === undefined || locked ? $.model : $.emit(
          CanvasEvents.Moved({ id, x: node.x + by.x, y: node.y + by.y })
        )
      },
      ToggledNode: ({ id }) =>
        locked
          ? $.model
          : $.evolve({ selected: (selected) => selected === id ? null : id }),
      PressedOutput: ({ at, id, pointerId }) => {
        const node = nodeAt(id)

        return node === undefined || locked || busy(pointerId)
          ? $.model
          : $.evolve({
            wire: () =>
              Wire.Pulling({
                source: id,
                pointerId,
                from: at,
                end: output(node),
                phase: wire?.source === id ? "cancelling" : "pressed"
              })
          })
      },
      PulledWire: ({ at, pointerId }) => {
        if (wire?._tag !== "Pulling" || wire.pointerId !== pointerId) {
          return $.model
        }

        const node = nodeAt(wire.source)

        if (node === undefined) {
          return $.model
        }

        const by = { x: at.x - wire.from.x, y: at.y - wire.from.y }

        if (wire.phase !== "dragging" && Math.hypot(by.x, by.y) < 4) {
          return $.model
        }

        const from = output(node)

        return $.evolve({
          wire: () => ({
            ...wire,
            phase: "dragging",
            end: { x: from.x + by.x / view.zoom, y: from.y + by.y / view.zoom }
          })
        })
      },
      ReleasedWire: ({ pointerId }) => {
        if (wire?._tag !== "Pulling" || wire.pointerId !== pointerId) {
          return $.model
        }

        if (wire.phase === "pressed") {
          return $.evolve({
            wire: () => Wire.Waiting({ source: wire.source })
          })
        }

        const target = Arr.findLast(
          nodes,
          ({ id, place, x, y }) =>
            id !== wire.source && place !== "start" &&
            wire.end.x > x - 16 && wire.end.x < x + WIDTH &&
            wire.end.y > y && wire.end.y < y + HEIGHT
        )

        return wire.phase === "dragging" && Option.isSome(target)
          ? connect(target.value.id)
          : $.evolve({ wire: () => null })
      },
      ActivatedOutput: ({ id }) => {
        if (wire?.source === id) {
          return $.evolve({ wire: () => null })
        }

        return nodeAt(id) === undefined || locked
          ? $.model
          : $.evolve({ wire: () => Wire.Waiting({ source: id }) })
      },
      CancelledWire: ({ pointerId }) =>
        wire?._tag === "Pulling" && wire.pointerId === pointerId
          ? $.evolve({ selected: () => null, wire: () => null })
          : $.model,
      // Only a waiting link ends here, as another finger may be drawing one.
      ClickedInput: ({ id }) =>
        wire?._tag === "Waiting" ? connect(id) : $.model,
      ClickedDelete: ({ id }) =>
        locked
          ? $.model
          : $.evolve({ selected: () => null, wire: () => null })
            .emit(CanvasEvents.Deleted({ id }))
            .run(HtmlCommand.focus(Board, () => Component.noop)),
      ClickedCut: ({ source, target }) =>
        locked
          ? $.model
          : $.emit(CanvasEvents.Disconnected({ source, target }))
            .run(HtmlCommand.focus(Board, () => Component.noop)),
      PressedEscape: () => $.evolve({ selected: () => null, wire: () => null }),
      ClickedFit: () =>
        size === null
          ? $.model
          : $.evolve({ view: () => fit(nodes, size) }),
      ToggledLock: () =>
        $.evolve({
          locked: (locked) => !locked,
          press: () => null,
          selected: () => null,
          wire: () => null
        }),
      ToggledFlow: () => $.evolve({ flowing: (flowing) => !flowing })
    })
  },
  view: (h, { flowing, locked, press, selected, view, wire }) => {
    const { edges, label, nodes } = h.props
    const byId = new Map(nodes.map((node) => [node.id, node]))

    const onKey = (id: string | null) => (event: Html.KeyPayload) => {
      if (event.ctrl || event.meta || event.alt) {
        return undefined
      }

      // Left to the page while there's nothing for it to stop.
      if (event.key === "Escape" && selected === null && wire === null) {
        return undefined
      }

      return id === null ? boardKey(event) : nodeKey(id, event)
    }

    const prevent = { preventDefault: true }

    const links = edges.flatMap((edge) => {
      const source = byId.get(edge.source)
      const target = byId.get(edge.target)

      return source === undefined || target === undefined
        ? []
        : [{
          ...edge,
          source,
          target,
          d: linkPath(output(source), input(target))
        }]
    })

    const wireFrom = wire === null ? undefined : byId.get(wire.source)

    return h.div
      // Links run left to right, whatever the page's language.
      .attr("dir", "ltr")
      .class(
        cn(
          "bg-background relative h-96 w-full overflow-hidden rounded-xl border",
          h.props.class
        )
      )
      .children(
        onDrag(h.div.ref(Board), {
          active: press?._tag === "Panning",
          press: ({ pointerId, x, y }) =>
            CanvasMessage.PressedBoard({ pointerId, at: { x, y } }),
          move: ({ pointerId, x, y }) =>
            CanvasMessage.MovedPointer({ pointerId, at: { x, y } }),
          release: ({ pointerId }) =>
            CanvasMessage.ReleasedPointer({ pointerId })
        })
          .attrs({
            role: "application",
            "aria-label": label,
            "aria-roledescription": "canvas",
            tabindex: "0"
          })
          .class(
            cn(
              "focus-visible:ring-ring/50 absolute inset-0 touch-none overflow-hidden rounded-[inherit] bg-[radial-gradient(var(--border)_1px,transparent_1px)] outline-none select-none focus-visible:ring-3 focus-visible:ring-inset",
              press?._tag === "Panning" ? "cursor-grabbing" : "cursor-grab"
            )
          )
          .style({
            backgroundSize: `${20 * view.zoom}px ${20 * view.zoom}px`,
            backgroundPosition: `${view.x}px ${view.y}px`
          })
          .onMount(WatchBoard())
          .on("keydown", onKey(null), prevent)
          .children(
            h.div.class("absolute start-0 top-0 origin-top-left").style({
              transform:
                `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`
            }).children(
              linkLayer(h, links, {
                flowing,
                pulled: pulledPath(wire, wireFrom)
              }),
              ...nodes.flatMap((node) => {
                const chosen = selected === node.id
                const waiting = wire !== null && wire.source !== node.id
                const linking = wire === null ? "no" : "this"

                return [
                  nodeCard(h, node, {
                    chosen,
                    locked,
                    dragging: press?._tag === "Dragging"
                  })
                    .on("keydown", onKey(node.id), prevent),
                  node.place !== "start" && inputPort(h, node, waiting),
                  node.place !== "end" &&
                  outputPort(h, node, waiting ? "other" : linking),
                  chosen && deleteButton(h, node)
                ]
              }),
              ...links.map((link) =>
                !locked &&
                cutButton(
                  h,
                  link,
                  selected === link.source.id || selected === link.target.id
                )
              )
            )
          ),
        viewControls(h, {
          locked,
          flowing,
          flows: edges.some(({ kind }) => kind === "active")
        }),
        h.p
          .attr("role", "status")
          .class(
            "bg-primary text-primary-foreground absolute start-3 top-3 max-w-[55%] rounded-md px-2.5 py-1 text-xs empty:hidden"
          )
          .children(
            wire?._tag === "Waiting" && wireFrom !== undefined
              ? `Press an input to link it from ${wireFrom.title}. Escape stops.`
              : ""
          )
      )
  }
})

/** Your own controls over the board's corner. It goes beside the `Canvas`, in a `relative` box. */
export const CanvasPanel = <Msg>(
  h: Html.H<Msg>,
  options: { readonly class?: string | undefined } = {}
) =>
  h.div.class(
    cn(
      "bg-card absolute end-3 top-3 flex gap-1 rounded-lg border p-1 shadow-xs",
      options.class
    )
  )
