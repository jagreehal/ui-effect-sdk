import { Icon } from "@/registry/new-york/lib/icon"
import { XIcon } from "@/registry/new-york/lib/icons"
import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Schema, Stream } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { Positioning } from "effect/ui/kit"

export const TourStep = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  description: Schema.String,
  /** The id of the element it's about. Without one, the step shows in the middle. */
  target: Schema.optionalKey(Schema.String),
  /** What to do before the tour goes on. The parent moves it on when that happens. */
  waitsFor: Schema.optionalKey(Schema.String)
})

const TourMessage = UiSchema.TaggedEnum({
  ClickedBack: {},
  ClickedNext: {},
  PressedLeave: {},
  ChangedPlacement: { placement: Positioning.Placement }
})

/** `Moved` asks for another step, and `Ended` for none. */
export const TourEvents = UiSchema.TaggedEnum({
  Moved: { step: Schema.Number },
  Ended: { finished: Schema.Boolean }
})

const selectorOf = (id: string) => `[id="${id}"]`

/** Takes the focus for a new step. */
const FocusStep = Mount.make(
  "Tour/FocusStep",
  {},
  (node: HTMLElement) =>
    Effect.sync(() => node.focus({ preventScroll: true })).pipe(
      Effect.as(Component.noop)
    )
)

/** Gives the focus back to where it was before the tour. */
const ReturnFocus = Mount.makeStream(
  "Tour/ReturnFocus",
  // The steps take the focus once they're in the page, so look before that.
  { beforeCommit: true },
  (node: HTMLElement) =>
    Stream.callback<never>(() =>
      Effect.acquireRelease(
        Effect.sync(() => document.activeElement),
        (before) =>
          Effect.sync(() => {
            const now = document.activeElement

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

const outline = (node: HTMLElement, target: Element) => () => {
  const { height, left, top, width } = target.getBoundingClientRect()

  Object.assign(node.style, {
    left: `${left - 4}px`,
    top: `${top - 4}px`,
    width: `${width + 8}px`,
    height: `${height + 8}px`
  })
}

const bringIntoView = (target: Element) => {
  const { bottom, top } = target.getBoundingClientRect()
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const box = target.closest("[data-tour-scroll]")?.getBoundingClientRect()

  if (
    top < Math.max(80, box?.top ?? 0) ||
    bottom > Math.min(innerHeight - 80, box?.bottom ?? innerHeight)
  ) {
    target.scrollIntoView({
      block: "center",
      behavior: still ? "auto" : "smooth"
    })
  }
}

/** Scrolls to the step's element, then keeps the outline on it. */
const FollowTarget = Mount.makeStream(
  "Tour/FollowTarget",
  { args: { selector: Schema.String } },
  (node: HTMLElement, { selector }) =>
    Stream.callback<never>(() =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const target = document.querySelector(selector)

          if (target === null) {
            return () => undefined
          }

          const follow = outline(node, target)
          const sizes = new ResizeObserver(follow)

          sizes.observe(target)
          // Captured, to hear every scroll container.
          addEventListener("scroll", follow, true)
          addEventListener("resize", follow)
          follow()
          bringIntoView(target)

          return () => {
            sizes.disconnect()
            removeEventListener("scroll", follow, true)
            removeEventListener("resize", follow)
          }
        }),
        (stop) => Effect.sync(stop)
      )
    )
)

// Right goes on and left goes back, in right-to-left pages too.
const onStepKey = ({ key }: Html.KeyPayload) => {
  if (key === "ArrowRight") {
    return TourMessage.ClickedNext()
  }

  return key === "ArrowLeft" ? TourMessage.ClickedBack() : undefined
}

const stepCard = (
  h: Html.H<typeof TourMessage.Type>,
  { at, count, step }: {
    readonly at: typeof TourStep.Type
    readonly step: number
    readonly count: number
  }
) =>
  h.div
    .class(
      "bg-popover focus-visible:ring-ring/50 flex flex-col gap-3 rounded-xl border p-4 text-sm shadow-lg outline-none focus-visible:ring-3"
    )
    .attrs({
      role: "dialog",
      tabindex: "-1",
      "aria-labelledby": h.id("title"),
      "aria-describedby": h.id("description")
    })
    .onMount(FocusStep())
    .on("keydown", onStepKey)
    .children(
      h.div.class("flex items-start gap-2").children(
        h.h2.id(h.id("title")).class("flex-1 font-medium").children(at.title),
        Button(h, { variant: "ghost", size: "icon-xs" })
          .attr("aria-label", "End the tour")
          .on("click", TourMessage.PressedLeave())
          .children(Icon(h, XIcon))
      ),
      h.p.id(h.id("description")).class("text-muted-foreground").children(
        at.description
      ),
      h.div.class("flex items-center gap-2").children(
        h.span.class("text-muted-foreground flex-1 text-xs tabular-nums")
          .children(`${step + 1} of ${count}`),
        step > 0 &&
          Button(h, { variant: "outline", size: "sm" })
            .on("click", TourMessage.ClickedBack())
            .children("Back"),
        at.waitsFor === undefined
          ? Button(h, { size: "sm" })
            .on("click", TourMessage.ClickedNext())
            .children(step + 1 === count ? "Done" : "Next")
          : h.span.class("text-xs font-medium").children(at.waitsFor)
      )
    )

/**
 * A walk through the page. The parent's Model holds the step, `null` when it isn't on:
 * `Tour(h, { props: { step: model.step, steps }, onEmit: { Moved: ({ step }) => Message.MovedTour({ step }), Ended: () => Message.EndedTour() } })`.
 * It dims the page but blocks nothing, so people can try what it shows.
 */
export const Tour = Html.component({
  name: "Tour",
  props: Schema.Struct({
    step: Schema.NullOr(Schema.Number),
    steps: Schema.Array(TourStep)
  }),
  model: Schema.Struct({ placement: Schema.NullOr(Positioning.Placement) }),
  message: TourMessage,
  events: TourEvents
}).make({
  init: () => ({ placement: null }),
  update: {
    ClickedBack: ($) => {
      const { step } = $.props

      return step === null || step === 0
        ? $.model
        : $.emit(TourEvents.Moved({ step: step - 1 }))
    },
    ClickedNext: ($) => {
      const { step, steps } = $.props

      // A step that waits goes on when its action happens, not before.
      if (step === null || steps[step]?.waitsFor !== undefined) {
        return $.model
      }

      return step + 1 === steps.length
        ? $.emit(TourEvents.Ended({ finished: true }))
        : $.emit(TourEvents.Moved({ step: step + 1 }))
    },
    PressedLeave: ($) => $.emit(TourEvents.Ended({ finished: false })),
    ChangedPlacement: ($, { placement }) =>
      $.evolve({ placement: () => placement })
  },
  subscriptions: ({ props }) => [
    props.step !== null &&
    HtmlSubscription.onDocument(
      "keydown",
      // Escape closes a popup or dialog that a step had them open first.
      ({ defaultPrevented, key, modal }) =>
        key === "Escape" && !defaultPrevented && !modal
          ? TourMessage.PressedLeave()
          : undefined
    )
  ],
  view: (h, { placement }) => {
    const { step, steps } = h.props
    const at = step === null ? undefined : steps[step]

    if (step === null || at === undefined) {
      return h.div.key("off").attr("hidden", "")
    }

    const { id, target } = at

    const spotlight = h.div
      .key(`spotlight-${id}`)
      .popover("manual", true)
      .class(
        cn(
          "pointer-events-none fixed inset-auto m-0 rounded-lg border-0 bg-transparent p-0 shadow-[0_0_0_100vmax_rgb(0_0_0/0.5)] transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none",
          target === undefined
            ? "top-1/2 left-1/2 size-0"
            : "outline-ring outline-2"
        )
      )
      .attr("aria-hidden", "true")

    const panel = h.div
      .key(`panel-${id}`)
      .popover("manual", true)
      .class(
        cn(
          "text-popover-foreground w-80 max-w-[calc(100vw-1rem)] overflow-visible border-0 bg-transparent p-0",
          target === undefined && "fixed inset-0 m-auto h-fit"
        )
      )
      .attr("data-side", placement?.side)
      .children(stepCard(h, { at, step, count: steps.length }))

    const parts = target === undefined ? [spotlight, panel] : [
      spotlight.onMount(FollowTarget({ selector: selectorOf(target) })),
      panel.attr("style", Positioning.positionerStyle("fixed")).onMount(
        Positioning.TrackPosition(
          Positioning.trackArgs(
            { sideOffset: 14, collisionPadding: 8, positionMethod: "fixed" },
            { side: "bottom", anchorSelector: selectorOf(target) }
          )
        ).pipe(
          Mount.map((placement) => TourMessage.ChangedPlacement({ placement }))
        )
      )
    ]

    return h.div.key("on").class("contents").onMount(ReturnFocus())
      .children(...parts)
  }
})
