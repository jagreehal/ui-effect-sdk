// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/timeline"`.
import { Html } from "effect/ui/html"

/**
 * Show dated events in order, like an activity feed, a changelog or an order's progress, with arrow keys between them.
 *
 * @stability experimental
 */
export const Timeline = Html.customElement({ tag: "ui-timeline" })

/**
 * Part of `<ui-timeline>`.
 *
 * @stability experimental
 */
export const TimelineItem = Html.customElement({ tag: "ui-timeline-item" })

/**
 * Part of `<ui-timeline>`.
 *
 * @stability experimental
 */
export const TimelineMarker = Html.customElement({ tag: "ui-timeline-marker" })

/**
 * Part of `<ui-timeline>`.
 *
 * @stability experimental
 */
export const TimelineConnector = Html.customElement({
  tag: "ui-timeline-connector"
})

/**
 * Binds to the `<time>` inside it, so its `datetime` stays machine readable.
 *
 * @stability experimental
 */
export const TimelineTime = Html.customElement({ tag: "ui-timeline-time" })

/**
 * Part of `<ui-timeline>`.
 *
 * @stability experimental
 */
export const TimelineTitle = Html.customElement({ tag: "ui-timeline-title" })

/**
 * Part of `<ui-timeline>`.
 *
 * @stability experimental
 */
export const TimelineDescription = Html.customElement({
  tag: "ui-timeline-description"
})
