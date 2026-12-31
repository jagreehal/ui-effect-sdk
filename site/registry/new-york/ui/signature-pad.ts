import { onDrag } from "@/registry/new-york/lib/drag"
import { Icon } from "@/registry/new-york/lib/icon"
import { RotateCcwIcon } from "@/registry/new-york/lib/icons"
import { Undo2Icon } from "@/registry/new-york/lib/more-icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Option, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand, HtmlFiles } from "effect/ui/html"

const WIDTH = 480
const HEIGHT = 180
const INK = 2.5

const Point = Schema.Struct({ x: Schema.Number, y: Schema.Number })

type Point = typeof Point.Type

const Box = Schema.Struct({
  left: Schema.Number,
  top: Schema.Number,
  width: Schema.Number
})

/** A place on the page, in the pad's units. */
const at = (point: Point, box: typeof Box.Type) => ({
  x: (point.x - box.left) * WIDTH / box.width,
  y: (point.y - box.top) * WIDTH / box.width
})

const round = (value: number) => Math.round(value * 10) / 10

/** A smooth path: each point bends the line, and the middles between them lie on it. */
const pathOf = (points: ReadonlyArray<Point>) => {
  const first = points.at(0)

  const rest = points.slice(1)

  if (first === undefined) {
    return ""
  }

  const last = rest.at(-1)

  // A tap has no length, and a round cap paints it as a dot.
  if (last === undefined) {
    return `M${round(first.x)} ${round(first.y)}h0.01`
  }

  const arcs = rest.slice(0, -1).map((point, index) => {
    const next = rest[index + 1] ?? point

    return `Q${round(point.x)} ${round(point.y)} ${
      round((point.x + next.x) / 2)
    } ${round((point.y + next.y) / 2)}`
  })

  return `M${round(first.x)} ${round(first.y)}${arcs.join("")}L${
    round(last.x)
  } ${round(last.y)}`
}

/** The signature as an SVG file's text, in black on nothing. */
export const signatureToSvg = (strokes: ReadonlyArray<string>) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none" stroke="#000" stroke-width="${INK}" stroke-linecap="round" stroke-linejoin="round">${
    // Stored strokes are anyone's text, so only what path data is made of.
    strokes.map((d) => `<path d="${d.replaceAll(/[^\w\s.,+-]/g, "")}"/>`).join(
      ""
    )
  }</svg>`

const drawPng = (strokes: ReadonlyArray<string>) =>
  Effect.callback<Blob | null>((resume) => {
    const canvas = document.createElement("canvas")

    canvas.width = WIDTH * 2
    canvas.height = HEIGHT * 2

    const context = canvas.getContext("2d")

    if (context === null) {
      return resume(Effect.succeed(null))
    }

    context.scale(2, 2)
    context.lineWidth = INK
    context.lineCap = "round"
    context.lineJoin = "round"

    for (const stroke of strokes) {
      context.stroke(new Path2D(stroke))
    }

    canvas.toBlob((blob) => resume(Effect.succeed(blob)), "image/png")
  })

/**
 * Downloads the signature. Run it from your `update`:
 * `$.run(DownloadSignature.make({ strokes: $.model.strokes, format: "png" }))`.
 */
export const DownloadSignature = Command.make(
  "DownloadSignature",
  {
    args: {
      strokes: Schema.Array(Schema.String),
      format: Schema.Literals(["svg", "png"])
    }
  },
  ({ format, strokes }) =>
    (format === "svg"
      ? Effect.succeed(
        new Blob([signatureToSvg(strokes)], { type: "image/svg+xml" })
      )
      : drawPng(strokes)).pipe(
        Effect.flatMap((blob) =>
          blob === null ? Effect.void : HtmlFiles.download(
            new File([blob], `signature.${format}`, { type: blob.type })
          )
        ),
        Effect.as(Component.noop)
      )
)

const SignaturePadMessage = UiSchema.TaggedEnum({
  PressedPad: { pointer: Schema.Number, x: Schema.Number, y: Schema.Number },
  MeasuredPad: {
    pointer: Schema.Number,
    x: Schema.Number,
    y: Schema.Number,
    box: Schema.NullOr(Box)
  },
  MovedPen: { pointer: Schema.Number, x: Schema.Number, y: Schema.Number },
  LiftedPen: { pointer: Schema.Number },
  LostPen: { pointer: Schema.Number },
  ClickedUndo: {},
  ClickedClear: {}
})

const Pen = UiSchema.TaggedEnum({
  Up: {},
  /** Down, before the pad's place is known. A tap can lift by then. */
  Measuring: { pointer: Schema.Number, lifted: Schema.Boolean },
  /** The box turns the pointer's place into the pad's. */
  Drawing: { pointer: Schema.Number, box: Box, points: Schema.Array(Point) }
})

/** `Changed` carries every stroke, as SVG path data. The parent's `update` decides whether it takes. */
export const SignaturePadEvents = UiSchema.TaggedEnum({
  Changed: { strokes: Schema.Array(Schema.String) }
})

const Pad = Html.ref("SignaturePad.pad", "div")

/**
 * A box people sign in with a mouse, a pen or a finger. The strokes are the
 * parent's, as SVG path data. Nothing can be drawn from the keyboard, so
 * offer a typed name beside it:
 *
 * `SignaturePad(h, { props: { label: "Signature", strokes: model.strokes }, onEmit: ({ strokes }) => Message.ChangedSignature({ strokes }) })`
 */
export const SignaturePad = Html.component({
  name: "SignaturePad",
  props: Schema.Struct({
    label: Schema.String,
    strokes: Schema.Array(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ pen: Pen }),
  message: SignaturePadMessage,
  events: SignaturePadEvents
}).make({
  init: () => ({ pen: Pen.Up() }),
  update: ($, message) => {
    const { strokes } = $.props

    const { pen } = $.model

    const lift = () => $.evolve({ pen: () => Pen.Up() })

    const finish = (points: ReadonlyArray<Point>) =>
      lift().emit(
        SignaturePadEvents.Changed({ strokes: [...strokes, pathOf(points)] })
      )

    // A second finger neither starts over nor ends the first one's stroke.
    const busy = (pointer: number) =>
      pen._tag !== "Up" && pen.pointer !== pointer &&
      !(pen._tag === "Measuring" && pen.lifted)

    return SignaturePadMessage.match(message, {
      PressedPad: ({ pointer, x, y }) =>
        busy(pointer)
          ? $.model
          : $.evolve({
            pen: () => Pen.Measuring({ pointer, lifted: false })
          }).run(
            HtmlCommand.measure(Pad, (box) =>
              SignaturePadMessage.MeasuredPad({
                pointer,
                x,
                y,
                box: Option.match(box, {
                  onNone: () => null,
                  onSome: ({ left, top, width }) => ({ left, top, width })
                })
              }))
          ),
      MeasuredPad: ({ box, pointer, x, y }) => {
        if (pen._tag !== "Measuring" || pen.pointer !== pointer) {
          return $.model
        }

        if (box === null) {
          return lift()
        }

        const points = [at({ x, y }, box)]

        return pen.lifted
          ? finish(points)
          : $.evolve({ pen: () => Pen.Drawing({ pointer, box, points }) })
      },
      MovedPen: ({ pointer, x, y }) =>
        pen._tag === "Drawing" && pen.pointer === pointer
          ? $.evolve({
            pen: () =>
              Pen.Drawing({
                pointer,
                box: pen.box,
                points: [...pen.points, at({ x, y }, pen.box)]
              })
          })
          : $.model,
      LiftedPen: ({ pointer }) => {
        if (pen._tag === "Up" || pen.pointer !== pointer) {
          return $.model
        }

        return pen._tag === "Drawing"
          ? finish(pen.points)
          : $.evolve({ pen: () => Pen.Measuring({ pointer, lifted: true }) })
      },
      LostPen: ({ pointer }) =>
        pen._tag !== "Up" && pen.pointer === pointer ? lift() : $.model,
      ClickedUndo: () =>
        $.emit(SignaturePadEvents.Changed({ strokes: strokes.slice(0, -1) }))
          .run(HtmlCommand.focus(Pad, () => Component.noop)),
      ClickedClear: () =>
        $.emit(SignaturePadEvents.Changed({ strokes: [] })).run(
          HtmlCommand.focus(Pad, () => Component.noop)
        )
    })
  },
  view: (h, model) => {
    const { label, strokes } = h.props

    return h.div.class(cn("relative w-full max-w-md", h.props.class)).children(
      onDrag(h.div.ref(Pad), {
        active: model.pen._tag !== "Up",
        press: ({ pointerId, x, y }) =>
          SignaturePadMessage.PressedPad({ pointer: pointerId, x, y }),
        move: ({ pointerId, x, y }) =>
          SignaturePadMessage.MovedPen({ pointer: pointerId, x, y }),
        release: ({ pointerId }) =>
          SignaturePadMessage.LiftedPen({ pointer: pointerId }),
        cancel: ({ pointerId }) =>
          SignaturePadMessage.LostPen({ pointer: pointerId })
      })
        .class(
          "bg-card border-input focus-visible:border-ring focus-visible:ring-ring/50 relative w-full cursor-crosshair touch-none overflow-hidden rounded-xl border outline-none select-none focus-visible:ring-3"
        )
        .style({ aspectRatio: `${WIDTH} / ${HEIGHT}` })
        .attrs({
          role: "img",
          tabindex: "0",
          "aria-label": `${label}, ${strokes.length === 0 ? "empty" : "signed"}`
        })
        .children(
          h.span.class(
            "border-muted-foreground/50 pointer-events-none absolute inset-x-6 bottom-[18%] border-b border-dashed"
          ),
          h.svg
            .class("pointer-events-none absolute inset-0 size-full fill-none")
            .attrs({
              viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
              stroke: "currentColor",
              "stroke-width": String(INK),
              "stroke-linecap": "round",
              "stroke-linejoin": "round",
              "aria-hidden": "true"
            })
            .children(
              strokes.map((d, index) => h.path.key(String(index)).attr("d", d)),
              model.pen._tag === "Drawing" &&
                h.path.key("current").attr("d", pathOf(model.pen.points))
            )
        ),
      strokes.length === 0
        ? null
        : h.div.key("actions").class("absolute end-2 top-2 flex gap-1")
          .children(
            Button(h, { variant: "secondary", size: "icon-sm" })
              .attr("aria-label", "Undo the last stroke")
              .on("click", SignaturePadMessage.ClickedUndo())
              .children(Icon(h, Undo2Icon)),
            Button(h, { variant: "secondary", size: "icon-sm" })
              .attr("aria-label", "Clear the signature")
              .on("click", SignaturePadMessage.ClickedClear())
              .children(Icon(h, RotateCcwIcon))
          )
    )
  }
})
