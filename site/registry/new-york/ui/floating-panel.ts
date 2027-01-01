import { closeOnEscape } from "@/registry/new-york/lib/close-on-escape"
import { onDrag } from "@/registry/new-york/lib/drag"
import { Icon } from "@/registry/new-york/lib/icon"
import { MinusIcon, XIcon } from "@/registry/new-york/lib/icons"
import { MaximizeIcon, MinimizeIcon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Queue, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"

const MARGIN = 8

const MIN_WIDTH = 240

const MIN_HEIGHT = 160

/** The title bar's height, which is all that shows while minimized. */
const BAR = 42

const Size = Schema.Struct({ width: Schema.Number, height: Schema.Number })

type Size = typeof Size.Type

const Rect = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  ...Size.fields
})

type Rect = typeof Rect.Type

/** What a drag moves: the whole panel, or the edges named by compass points. */
const Grip = Schema.Literals([
  "move",
  "n",
  "s",
  "e",
  "w",
  "ne",
  "nw",
  "se",
  "sw"
])

type Grip = typeof Grip.Type

const Move = Schema.Struct({ grip: Grip, dx: Schema.Number, dy: Schema.Number })

type Move = typeof Move.Type

const Stage = Schema.Literals(["default", "minimized", "maximized"])

type Stage = typeof Stage.Type

const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(value, high))

/** The panel at its size or smaller, wholly inside the viewport. */
const keepInside = (rect: Rect, viewport: Size): Rect => {
  const width = Math.min(rect.width, viewport.width - 2 * MARGIN)
  const height = Math.min(rect.height, viewport.height - 2 * MARGIN)

  return {
    x: clamp(rect.x, MARGIN, viewport.width - width - MARGIN),
    y: clamp(rect.y, MARGIN, viewport.height - height - MARGIN),
    width,
    height
  }
}

/** `keepInside`, but only the bar has to fit while that's all that shows. */
const kept = (rect: Rect, viewport: Size, stage: Stage): Rect =>
  stage === "minimized"
    ? {
      ...keepInside({ ...rect, height: BAR }, viewport),
      height: rect.height
    }
    : keepInside(rect, viewport)

/** The panel after a grip moves by `dx` and `dy`. The edges it doesn't name stay put. */
const dragged = (
  rect: Rect,
  { dx, dy, grip }: Move,
  viewport: Size
): Rect => {
  // The caller keeps a moved panel inside, by the stage it's in.
  if (grip === "move") {
    return { ...rect, x: rect.x + dx, y: rect.y + dy }
  }

  const right = rect.x + rect.width
  const bottom = rect.y + rect.height

  const x = grip.includes("w")
    ? clamp(rect.x + dx, MARGIN, right - MIN_WIDTH)
    : rect.x

  const y = grip.includes("n")
    ? clamp(rect.y + dy, MARGIN, bottom - MIN_HEIGHT)
    : rect.y

  const end = grip.includes("e")
    ? clamp(right + dx, x + MIN_WIDTH, viewport.width - MARGIN)
    : right

  const foot = grip.includes("s")
    ? clamp(bottom + dy, y + MIN_HEIGHT, viewport.height - MARGIN)
    : bottom

  return { x, y, width: end - x, height: foot - y }
}

const FloatingPanelMessage = UiSchema.TaggedEnum({
  OpenedPanel: { viewport: Size },
  ResizedWindow: { viewport: Size },
  PressedGrip: {
    grip: Grip,
    pointer: Schema.Number,
    x: Schema.Number,
    y: Schema.Number
  },
  DraggedGrip: { pointer: Schema.Number, x: Schema.Number, y: Schema.Number },
  ReleasedGrip: { pointer: Schema.Number },
  NudgedPanel: { move: Move },
  ToggledMinimized: {},
  ToggledMaximized: {},
  PressedEscape: {},
  ClickedClose: {}
})

/** `Closed` asks the parent to close it, by the close button or Escape. */
export const FloatingPanelEvents = UiSchema.TaggedEnum({ Closed: {} })

const viewportSize = (): Size => ({
  width: document.documentElement.clientWidth,
  height: window.innerHeight
})

/**
 * Reports the viewport and Escape, takes the focus, and gives it back when the
 * panel goes.
 */
const EnterPanel = Mount.makeStream(
  "FloatingPanel/EnterPanel",
  {},
  (node: HTMLElement) =>
    Stream.callback<Size | "escape">((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const before = document.activeElement

          // Heard after whatever is inside, so a menu there keeps its Escape.
          const listen = (event: KeyboardEvent) => {
            closeOnEscape(event, () => Queue.offerUnsafe(queue, "escape"))
          }

          node.addEventListener("keydown", listen)
          node.focus({ preventScroll: true })
          Queue.offerUnsafe(queue, viewportSize())

          return { before, listen }
        }),
        ({ before, listen }) =>
          Effect.sync(() => {
            node.removeEventListener("keydown", listen)

            const now = document.activeElement

            // The focus stays put when the reader has moved on to the page.
            if (
              before instanceof HTMLElement &&
              (now === document.body || node.contains(now))
            ) {
              before.focus({ preventScroll: true })
            }
          })
      )
    )
)

const arrows = new Map([
  ["ArrowLeft", { x: -1, y: 0 }],
  ["ArrowRight", { x: 1, y: 0 }],
  ["ArrowUp", { x: 0, y: -1 }],
  ["ArrowDown", { x: 0, y: 1 }]
])

// Escape in a drag is answered here, ahead of the release that may follow at
// once. Otherwise it's left to `EnterPanel`, after whatever is inside.
const onPanelKey =
  (dragging: boolean) =>
  (
    { alt, ctrl, key, meta, shift }: Html.KeyPayload
  ) => {
    if (key === "Escape") {
      return dragging ? FloatingPanelMessage.PressedEscape() : undefined
    }

    const arrow = arrows.get(key)

    if (arrow === undefined || ctrl || meta) {
      return undefined
    }

    const step = shift ? 10 : 1

    return FloatingPanelMessage.NudgedPanel({
      move: {
        grip: alt ? "se" : "move",
        dx: arrow.x * step,
        dy: arrow.y * step
      }
    })
  }

/** Keeps the arrows for the control that has the focus. */
const onInnerKey = () => undefined

const grips = [
  { grip: "n", class: "inset-x-3 -top-1 h-2 cursor-ns-resize" },
  { grip: "s", class: "inset-x-3 -bottom-1 h-2 cursor-ns-resize" },
  { grip: "e", class: "inset-y-3 -right-1 w-2 cursor-ew-resize" },
  { grip: "w", class: "inset-y-3 -left-1 w-2 cursor-ew-resize" },
  { grip: "ne", class: "-top-1 -right-1 size-4 cursor-nesw-resize" },
  { grip: "nw", class: "-top-1 -left-1 size-4 cursor-nwse-resize" },
  { grip: "se", class: "-right-1 -bottom-1 size-4 cursor-nwse-resize" },
  { grip: "sw", class: "-bottom-1 -left-1 size-4 cursor-nesw-resize" }
] as const

type Msg = typeof FloatingPanelMessage.Type

const dragOf = (grip: Grip, active: boolean) => ({
  active,
  press: ({ pointerId, x, y }: Html.PointerPayload) =>
    FloatingPanelMessage.PressedGrip({ grip, pointer: pointerId, x, y }),
  move: ({ pointerId, x, y }: Html.PointerPayload) =>
    FloatingPanelMessage.DraggedGrip({ pointer: pointerId, x, y }),
  release: ({ pointerId }: Html.PointerPayload) =>
    FloatingPanelMessage.ReleasedGrip({ pointer: pointerId })
})

const edges = (h: Html.H<Msg>, dragging: boolean) =>
  grips.map(({ class: place, grip }) =>
    onDrag(h.div, dragOf(grip, dragging))
      .key(grip)
      .class(cn("absolute touch-none", place))
      .attr("data-grip", grip)
  )

const grabClass = (stage: Stage, dragging: boolean): string => {
  if (stage === "maximized") {
    return ""
  }

  return dragging ? "cursor-grabbing" : "cursor-grab"
}

const titleBar = (
  h: Html.H<Msg>,
  { dragging, stage, title }: {
    readonly title: string
    readonly stage: Stage
    readonly dragging: boolean
  }
) => {
  const minimized = stage === "minimized"
  const maximized = stage === "maximized"

  const control = (key: string, name: string) =>
    Button(h, { variant: "ghost", size: "icon-sm" })
      .key(key)
      .attr("aria-label", name)

  return onDrag(h.div, dragOf("move", dragging))
    .class(
      cn(
        "flex h-10 shrink-0 touch-none items-center gap-0.5 ps-3 pe-1.5 select-none",
        !minimized && "border-b",
        grabClass(stage, dragging)
      )
    )
    .on("dblclick", FloatingPanelMessage.ToggledMaximized())
    .children(
      h.h2.id(h.id("title")).class("flex-1 truncate font-medium").children(
        title
      ),
      // Shielded, so a press on a button doesn't drag.
      h.div.class("flex")
        .on("pointerdown", () => undefined)
        .on("dblclick", () => undefined)
        .on("keydown", onInnerKey)
        .children(
          control("minimize", minimized ? "Restore" : "Minimize")
            .on("click", FloatingPanelMessage.ToggledMinimized())
            .children(Icon(h, minimized ? MinimizeIcon : MinusIcon)),
          control("maximize", maximized ? "Restore" : "Maximize")
            .on("click", FloatingPanelMessage.ToggledMaximized())
            .children(Icon(h, maximized ? MinimizeIcon : MaximizeIcon)),
          control("close", "Close")
            .on("click", FloatingPanelMessage.ClickedClose())
            .children(Icon(h, XIcon))
        )
    )
}

const nowhere: Rect = { x: 0, y: 0, width: 0, height: 0 }

const placeOf = (stage: Stage, rect: Rect, viewport: Size) => {
  const { height, width, x, y } = stage === "maximized"
    ? keepInside({ x: 0, y: 0, ...viewport }, viewport)
    : rect

  return {
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${stage === "minimized" ? BAR : height}px`
  }
}

/**
 * A window over the page, which stays usable. The parent's Model says whether it's open:
 * `FloatingPanel(h, { props: { open: model.open, title: "Colors" }, slots: { body: ... }, onEmit: { Closed: () => Message.ClosedPanel() } })`.
 * With the panel focused, the arrows move it, Alt and the arrows resize it, and Shift makes each step 10 pixels.
 * It keeps its place while closed.
 */
export const FloatingPanel = Html.component({
  name: "FloatingPanel",
  props: Schema.Struct({
    open: Schema.Boolean,
    title: Schema.String,
    /** Its first size, 320 by 240 unless you say. */
    width: Schema.optionalKey(Schema.Number),
    height: Schema.optionalKey(Schema.Number),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    viewport: Size,
    // Unknown until the first opening measures the viewport.
    rect: Schema.NullOr(Rect),
    stage: Stage,
    drag: Schema.NullOr(
      Schema.Struct({
        grip: Grip,
        pointer: Schema.Number,
        x: Schema.Number,
        y: Schema.Number,
        from: Rect
      })
    ),
    // Where the keyboard put it, for screen readers.
    said: Schema.String
  }),
  message: FloatingPanelMessage,
  events: FloatingPanelEvents,
  slots: ["body"]
}).make({
  init: () => ({
    viewport: { width: 0, height: 0 },
    rect: null,
    stage: "default" as const,
    drag: null,
    said: ""
  }),
  update: {
    OpenedPanel: ($, { viewport }) => {
      const { height = 240, width = 320 } = $.props

      return $.evolve({
        viewport: () => viewport,
        drag: () => null,
        rect: (rect) =>
          kept(
            rect ?? {
              // In the corner, to cover as little of the page as it can.
              x: viewport.width - width - 24,
              y: viewport.height - height - 24,
              width,
              height
            },
            viewport,
            $.model.stage
          )
      })
    },
    ResizedWindow: ($, { viewport }) =>
      $.evolve({
        viewport: () => viewport,
        rect: (rect) => rect && kept(rect, viewport, $.model.stage)
      }),
    PressedGrip: ($, { grip, pointer, x, y }) => {
      const { drag, rect, stage } = $.model

      // A second finger leaves the first one's drag alone.
      const taken = drag !== null && drag.pointer !== pointer

      return rect === null || stage === "maximized" || taken
        ? $.model
        : $.evolve({ drag: () => ({ grip, pointer, x, y, from: rect }) })
    },
    DraggedGrip: ($, { pointer, x, y }) => {
      const { drag, stage, viewport } = $.model

      if (drag === null || drag.pointer !== pointer) {
        return $.model
      }

      const move = { grip: drag.grip, dx: x - drag.x, dy: y - drag.y }

      return $.evolve({
        rect: () => kept(dragged(drag.from, move, viewport), viewport, stage)
      })
    },
    ReleasedGrip: ($, { pointer }) =>
      $.model.drag?.pointer === pointer
        ? $.evolve({ drag: () => null })
        : $.model,
    NudgedPanel: ($, { move }) => {
      const { rect, stage, viewport } = $.model

      if (
        rect === null || stage === "maximized" ||
        (stage === "minimized" && move.grip !== "move")
      ) {
        return $.model
      }

      const next = kept(dragged(rect, move, viewport), viewport, stage)

      return $.evolve({
        rect: () => next,
        said: () =>
          move.grip === "move"
            ? `${Math.round(next.x)} from the left, ${
              Math.round(next.y)
            } from the top`
            : `${Math.round(next.width)} by ${Math.round(next.height)}`
      })
    },
    // A new stage takes the edges away, so it ends any drag.
    ToggledMinimized: ($) => {
      const { rect, stage, viewport } = $.model
      const next = stage === "minimized" ? "default" : "minimized"

      return $.evolve({
        stage: () => next,
        drag: () => null,
        rect: () => rect && kept(rect, viewport, next)
      })
    },
    ToggledMaximized: ($) => {
      const { rect, stage, viewport } = $.model
      const next = stage === "maximized" ? "default" : "maximized"

      return $.evolve({
        stage: () => next,
        drag: () => null,
        rect: () => rect && kept(rect, viewport, next)
      })
    },
    // The first Escape in a drag puts the panel back. The next one closes it.
    PressedEscape: ($) => {
      const { drag } = $.model

      return drag === null
        ? $.emit(FloatingPanelEvents.Closed())
        : $.evolve({ rect: () => drag.from, drag: () => null })
    },
    ClickedClose: ($) => $.emit(FloatingPanelEvents.Closed())
  },
  subscriptions: ({ props }) => [
    props.open &&
    // Measured as on opening: the payload's width counts the scrollbar.
    HtmlSubscription.onWindow(
      "resize",
      () => FloatingPanelMessage.ResizedWindow({ viewport: viewportSize() })
    )
  ],
  view: (h, { drag, rect, said, stage, viewport }) => {
    const { open, title } = h.props
    const minimized = stage === "minimized"

    const panel = h.div
      .popover("manual", open)
      .class(
        cn(
          "bg-popover text-popover-foreground focus-visible:ring-ring/50 fixed inset-auto m-0 overflow-visible rounded-xl border p-0 text-sm shadow-xl outline-none focus-visible:ring-3",
          // Focusable already, but not seen before it has a place.
          rect === null && "opacity-0",
          h.props.class
        )
      )
      .style(placeOf(stage, rect ?? nowhere, viewport))
      .attrs({
        role: "dialog",
        tabindex: "0",
        "aria-labelledby": h.id("title"),
        "aria-describedby": h.id("help"),
        "data-stage": stage
      })
      .on("keydown", onPanelKey(drag !== null), { preventDefault: true })
      .children(
        h.div.class("flex h-full flex-col overflow-hidden rounded-[inherit]")
          .children(
            titleBar(h, { title, stage, dragging: drag !== null }),
            h.div
              .class("min-h-0 flex-1 overflow-auto p-3 [&[hidden]]:hidden")
              .attr("hidden", minimized ? "" : undefined)
              .on("keydown", onInnerKey)
              .children(h.slots.body)
          ),
        stage === "default" && edges(h, drag !== null),
        h.p.id(h.id("help")).class("sr-only").children(
          "Arrow keys move it, Alt and arrow keys resize it, Shift takes bigger steps, Escape closes it."
        ),
        h.p.class("sr-only").attr("role", "status").children(said)
      )

    return open
      ? panel.onMount(
        EnterPanel().pipe(
          Mount.map((seen) =>
            seen === "escape"
              ? FloatingPanelMessage.PressedEscape()
              : FloatingPanelMessage.OpenedPanel({ viewport: seen })
          )
        )
      )
      : panel
  }
})
