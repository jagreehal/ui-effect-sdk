import { Icon } from "@/registry/new-york/lib/icon"
import { cn } from "@/registry/new-york/lib/utils"
import { Option, Schema } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Toolbar, ToolbarButton } from "ui-effect-sdk/toolbar"

const SIZE = 48

const GROWTH = 32

const GAP = 8

/** How far from the pointer icons still grow. */
const REACH = 140

/** An icon's width, from the pointer's distance to where it rests. */
const sizeAt = (
  index: number,
  count: number,
  fromCenter: number
): number => {
  const rest = (index - (count - 1) / 2) * (SIZE + GAP)
  const distance = Math.min(Math.abs(fromCenter - rest), REACH)

  return SIZE + GROWTH * (1 + Math.cos(Math.PI * distance / REACH)) / 2
}

const DockItem = Schema.Struct({
  value: Schema.String,
  /** Names the icon, and shows above it. */
  label: Schema.String,
  /** An icon from `lib/icons`. */
  icon: Schema.Struct({
    viewBox: Schema.String,
    stroke: Schema.Boolean,
    nodes: Schema.Array(
      Schema.Tuple([
        Schema.String,
        Schema.Record(Schema.String, Schema.String)
      ])
    )
  }),
  /** Draws the dot under it. */
  open: Schema.Boolean,
  /** Classes for the tile, such as its color. */
  class: Schema.optionalKey(Schema.String)
})

const DockMessage = UiSchema.TaggedEnum({
  EnteredDock: {},
  MeasuredDock: { center: Schema.Number },
  MovedPointer: { x: Schema.Number },
  LeftDock: {},
  ClickedItem: { value: Schema.String }
})

/** `Pressed` carries the item's `value`. The parent's `update` decides what opens. */
export const DockEvents = UiSchema.TaggedEnum({
  Pressed: { value: Schema.String }
})

const Shelf = Html.ref("Dock.shelf", "div")

/**
 * A shelf of icons that grow as a mouse comes near, where the window has room. The arrow keys move between them:
 * `Dock(h, { props: { label: "Apps", items }, onEmit: { Pressed: ({ value }) => Message.PressedApp({ app: value }) } })`.
 * Register its elements once: `import "@ui-sdk/web/toolbar"`.
 */
export const Dock = Html.component({
  name: "Dock",
  props: Schema.Struct({
    label: Schema.String,
    items: Schema.Array(DockItem),
    class: Schema.optionalKey(Schema.String)
  }),
  // Both in viewport pixels. `center` is unknown until the pointer comes in.
  model: Schema.Struct({
    center: Schema.NullOr(Schema.Number),
    pointer: Schema.NullOr(Schema.Number)
  }),
  message: DockMessage,
  events: DockEvents
}).make({
  init: () => ({ center: null, pointer: null }),
  update: {
    // Measured on each visit, as the page may have scrolled or resized.
    EnteredDock: ($) =>
      $.model.pointer === null
        ? $.run(
          HtmlCommand.measure(
            Shelf,
            Option.match({
              onNone: () => Component.noop,
              onSome: ({ width, x }) =>
                DockMessage.MeasuredDock({ center: x + width / 2 })
            })
          )
        )
        : $.model,
    MeasuredDock: ($, { center }) => $.evolve({ center: () => center }),
    MovedPointer: ($, { x }) => $.evolve({ pointer: () => x }),
    LeftDock: ($) => $.evolve({ pointer: () => null }),
    ClickedItem: ($, { value }) => $.emit(DockEvents.Pressed({ value }))
  },
  view: (h, { center, pointer }) => {
    const { items, label } = h.props

    // The shelf stays centered here as it widens, so the center it measured holds.
    return h.div
      .ref(Shelf)
      .class(cn("flex w-full justify-center", h.props.class))
      .children(
        Toolbar(h)
          .class(
            "bg-card flex h-16 items-end gap-2 rounded-2xl border px-2 pb-2"
          )
          .attr("aria-label", label)
          .on(
            "pointerenter",
            ({ pointerType }) =>
              pointerType === "touch" ? undefined : DockMessage.EnteredDock()
          )
          .on(
            "pointermove",
            ({ pointerType, x }) =>
              pointerType === "touch"
                ? undefined
                : DockMessage.MovedPointer({ x })
          )
          .on("pointerleave", DockMessage.LeftDock())
          .children(
            items.map((item, index) =>
              ToolbarButton(h).key(item.value).children(
                h.button
                  .class(
                    "group/dock focus-visible:ring-ring/50 relative size-(--size) shrink-0 rounded-xl transition-[width,height] duration-100 ease-out outline-none focus-visible:[--size:64px]! focus-visible:ring-3 max-sm:[--size:48px]! motion-reduce:[--size:48px]! motion-reduce:transition-none"
                  )
                  .style({
                    "--size": `${
                      center === null || pointer === null
                        ? SIZE
                        : sizeAt(index, items.length, pointer - center)
                    }px`
                  })
                  .attrs({
                    type: "button",
                    "aria-pressed": item.open ? "true" : "false"
                  })
                  .on("click", DockMessage.ClickedItem({ value: item.value }))
                  .children(
                    h.span
                      .class(
                        cn(
                          "bg-muted text-foreground grid size-full place-items-center rounded-[inherit] transition-transform group-active/dock:scale-95 motion-reduce:transition-none",
                          item.class
                        )
                      )
                      .children(Icon(h, item.icon, { class: "size-1/2" })),
                    // Invisible until needed, but always the button's name.
                    h.span.class(
                      "bg-foreground text-background pointer-events-none absolute bottom-full left-1/2 mb-2 w-max -translate-x-1/2 rounded-md px-2 py-1 text-xs opacity-0 transition-opacity group-hover/dock:opacity-100 group-focus-visible/dock:opacity-100 motion-reduce:transition-none"
                    ).children(item.label),
                    item.open &&
                      h.span.class(
                        "bg-foreground absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full"
                      )
                  )
              )
            )
          )
      )
  }
})
