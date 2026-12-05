// Generated from @ui-sdk/web@0.1.0-beta.24 custom-elements.json by scripts/generate.ts. Do not edit.
// Register the elements with `import "@ui-sdk/web/carousel"`.
import * as Schema from "effect/Schema"
import { Html } from "effect/ui/html"
import { change } from "../Change.ts"
import { controlled } from "../Controlled.ts"

const CarouselPageSchema = Schema.Finite

const CarouselPlayingSchema = Schema.Boolean

const CarouselElement = Html.customElement({
  tag: "ui-carousel",
  properties: {
    page: CarouselPageSchema,
    playing: CarouselPlayingSchema
  },
  events: {
    /** Runs when the page wants to change. `event.detail.reason` says why, and `event.preventDefault()` stays on the page. */
    "pagechange": change(CarouselPageSchema),
    /** Runs once the slides come to rest on a page, after a spring, a drag or a scroll, with that page. Start work there that would stutter the motion. */
    "pagechangecomplete": Schema.Unknown,
    /** Runs when rotation wants to start or stop. Keyboard focus moving in and the user paging stop it, as the carousel pattern asks. */
    "playingchange": change(CarouselPlayingSchema)
  }
})

/**
 * Page through slides with native scrolling, keyboard controls, and optional rotation.
 *
 * @stability experimental
 */
export const Carousel = Object.assign(CarouselElement, {
  /**
   * Binds `page` to the Model: `Carousel(h).pipe(Carousel.page(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  page: controlled<"page", "pagechange", typeof CarouselPageSchema.Type>(
    "page",
    "pagechange"
  ),

  /**
   * Binds `playing` to the Model: `Carousel(h).pipe(Carousel.playing(model.x, (x) => Msg.Changed({ x })))`.
   *
   * @stability experimental
   */
  playing: controlled<
    "playing",
    "playingchange",
    typeof CarouselPlayingSchema.Type
  >("playing", "playingchange")
})

/**
 * Part of `<ui-carousel>`.
 *
 * @stability experimental
 */
export const CarouselViewport = Html.customElement({
  tag: "ui-carousel-viewport"
})

/**
 * Part of `<ui-carousel>`.
 *
 * @stability experimental
 */
export const CarouselContent = Html.customElement({
  tag: "ui-carousel-content"
})

/**
 * Part of `<ui-carousel>`.
 *
 * @stability experimental
 */
export const CarouselItem = Html.customElement({ tag: "ui-carousel-item" })

/**
 * Part of `<ui-carousel>`.
 *
 * @stability experimental
 */
export const CarouselPrevious = Html.customElement({
  tag: "ui-carousel-previous"
})

/**
 * Part of `<ui-carousel>`.
 *
 * @stability experimental
 */
export const CarouselNext = Html.customElement({ tag: "ui-carousel-next" })

/**
 * Part of `<ui-carousel>`.
 *
 * @stability experimental
 */
export const CarouselPlayToggle = Html.customElement({
  tag: "ui-carousel-play-toggle"
})

/**
 * Part of `<ui-carousel>`.
 *
 * @stability experimental
 */
export const CarouselIndicatorGroup = Html.customElement({
  tag: "ui-carousel-indicator-group"
})

/**
 * Part of `<ui-carousel>`.
 *
 * @stability experimental
 */
export const CarouselIndicator = Html.customElement({
  tag: "ui-carousel-indicator"
})
