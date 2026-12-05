// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/accordion"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const AccordionValueSchema = Schema.Array(Schema.String)

const AccordionElement = Html.customElement({
  tag: "ui-accordion",
  properties: {
    value: AccordionValueSchema
  },
  events: {
    /** Runs when items want to open or close. `event.detail.reason` says why, and `event.preventDefault()` stops it. */
    "valuechange": change(AccordionValueSchema)
  }
})

/**
 * Show and hide sections of content from their headings.
 *
 * @stability experimental
 */
export const Accordion = Object.assign(AccordionElement, {
  /**
   * Binds `value` to the Model: `Accordion(h).pipe(Accordion.value(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  value: controlled<"value", "valuechange", typeof AccordionValueSchema.Type>(
    "value",
    "valuechange"
  )
})

/**
 * Fires `openchange` and `openchangecomplete` with the item's open state.
 *
 * @stability experimental
 */
export const AccordionItem = Html.customElement({
  tag: "ui-accordion-item",
  events: {
    /** Runs before the item opens or closes, before the accordion's `valuechange`. `event.preventDefault()` stops it. */
    "openchange": change(Schema.Boolean),
    /** Runs once the item's panel has finished opening or closing, after any animation. */
    "openchangecomplete": Schema.Unknown
  }
})

/**
 * Binds to the heading inside it. Without one, the element is the heading.
 *
 * @stability experimental
 */
export const AccordionHeader = Html.customElement({
  tag: "ui-accordion-header"
})

/**
 * A wrapper, so the trigger stays a real button with its built-in behavior.
 *
 * @stability experimental
 */
export const AccordionTrigger = Html.customElement({
  tag: "ui-accordion-trigger"
})

/**
 * Part of `<ui-accordion>`.
 *
 * @stability experimental
 */
export const AccordionPanel = Html.customElement({ tag: "ui-accordion-panel" })
