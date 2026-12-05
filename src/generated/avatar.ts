// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/avatar"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"

/**
 * Show an image with a fallback while it loads or if it fails.
 *
 * @stability experimental
 */
export const Avatar = Html.customElement({
  tag: "ui-avatar",
  events: {
    /** Runs when the image's loading status changes: `"loading"` when it gets a source, `"loaded"`, `"error"`, and `"idle"` when it leaves the page. `event.detail.reason` says why, and `event.detail.event` is the image's `load` or `error` event, or undefined when the status was known at once, like for a cached image. */
    "loadingstatuschange": change(Schema.Unknown)
  }
})

/**
 * Part of `<ui-avatar>`.
 *
 * @stability experimental
 */
export const AvatarFallback = Html.customElement({ tag: "ui-avatar-fallback" })
