// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/resizable"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const ResizableLayoutSchema = Schema.Array(Schema.Finite)

const ResizableElement = Html.customElement({
  tag: "ui-resizable",
  properties: {
    layout: ResizableLayoutSchema
  },
  events: {
    /** Runs while the layout changes: on every frame of a drag and every key. `event.preventDefault()` keeps the layout. */
    "layoutchange": change(ResizableLayoutSchema),
    /** Runs once an interaction that changed the layout ends: the pointer lifts, the key comes up, or a panel collapses. For saving. */
    "layoutcommit": change(Schema.Array(Schema.Finite))
  }
})

/**
 * Resize, collapse, and save panel layouts with pointer and keyboard controls.
 *
 * @stability experimental
 */
export const Resizable = Object.assign(ResizableElement, {
  /**
   * Binds `layout` to the Model: `Resizable(h).pipe(Resizable.layout(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  layout: controlled<
    "layout",
    "layoutchange",
    typeof ResizableLayoutSchema.Type
  >("layout", "layoutchange")
})

/**
 * Part of `<ui-resizable>`.
 *
 * @stability experimental
 */
export const ResizablePanel = Html.customElement({ tag: "ui-resizable-panel" })

/**
 * Part of `<ui-resizable>`.
 *
 * @stability experimental
 */
export const ResizableHandle = Html.customElement({
  tag: "ui-resizable-handle"
})
