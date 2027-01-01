import { cn } from "@/registry/new-york/lib/utils"
import { Effect, Schema, Stream } from "effect"
import type { View } from "effect/ui"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

/** How far the names stand outside the component, and the outline outside its part. */
const reach = (stage: Element) => stage.clientWidth < 400 ? 8 : 24

const outline = 3

type Side = "top" | "bottom" | "start" | "end"

const partsOf = (stage: HTMLElement) => [
  ...stage.querySelectorAll<HTMLElement>("[data-anatomy-part]")
]

/** Where a name stands on the `side` of `box`, and how long its line is to clear `all`. */
const placement = (
  side: string | undefined,
  box: DOMRect,
  all: DOMRect
) => {
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2

  if (side === "top") {
    return {
      x,
      y: box.top - outline,
      line: box.top - all.top,
      move: "-50% -100%"
    }
  }

  if (side === "bottom") {
    return {
      x,
      y: box.bottom + outline,
      line: all.bottom - box.bottom,
      move: "-50% 0"
    }
  }

  return side === "left"
    ? {
      x: box.left - outline,
      y,
      line: box.left - all.left,
      move: "-100% -50%"
    }
    : {
      x: box.right + outline,
      y,
      line: all.right - box.right,
      move: "0 -50%"
    }
}

const placeAll = (stage: HTMLElement, active: string | null) => {
  const frame = stage.getBoundingClientRect()
  const rtl = getComputedStyle(stage).direction === "rtl"
  const parts = partsOf(stage)
  const boxes = parts.map((part) => part.getBoundingClientRect())
  const left = Math.min(...boxes.map((box) => box.left))
  const top = Math.min(...boxes.map((box) => box.top))

  const all = new DOMRect(
    left,
    top,
    Math.max(...boxes.map((box) => box.right)) - left,
    Math.max(...boxes.map((box) => box.bottom)) - top
  )

  for (const part of parts) {
    part.toggleAttribute("data-active", part.dataset.anatomyPart === active)
  }

  for (
    const callout of stage.querySelectorAll<HTMLElement>("[data-anatomy-for]")
  ) {
    const part = parts.find(({ dataset }) =>
      dataset.anatomyPart === callout.dataset.anatomyFor
    )

    callout.hidden = part === undefined

    if (part !== undefined) {
      const { side } = callout.dataset

      const { line, move, x, y } = placement(
        side === (rtl ? "end" : "start") ? "left" : side,
        part.getBoundingClientRect(),
        all
      )

      callout.style.left = `${x - frame.x - stage.clientLeft}px`
      callout.style.top = `${y - frame.y - stage.clientTop}px`
      callout.style.translate = move
      callout.style.setProperty("--anatomy-line", `${line + reach(stage)}px`)
    }
  }

  stage.toggleAttribute("data-placed", true)
}

/**
 * Measures the parts and stands each name beside its own: on its side, in
 * the middle, with a line as long as it takes to clear every other part.
 */
const PlaceCallouts = Mount.make(
  "Anatomy.placeCallouts",
  { args: { active: Schema.NullOr(Schema.String) } },
  (stage: HTMLElement, args, changes) =>
    Effect.gen(function*() {
      let { active } = args

      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const sizes = new ResizeObserver(() =>
            requestAnimationFrame(() => placeAll(stage, active))
          )

          // Safe to repeat: the observer keeps each element once.
          const observeAll = () => {
            for (const element of [stage, ...partsOf(stage)]) {
              sizes.observe(element)
            }
          }

          // Parts drawn later get a name too. `placeAll` adds no elements.
          const parts = new MutationObserver(() => {
            observeAll()
            placeAll(stage, active)
          })

          observeAll()
          parts.observe(stage, { childList: true, subtree: true })

          return { parts, sizes }
        }),
        ({ parts, sizes }) =>
          Effect.sync(() => {
            parts.disconnect()
            sizes.disconnect()
          })
      )

      yield* Stream.runForEach(changes, (next) =>
        Effect.sync(() => {
          active = next.active
          placeAll(stage, active)
        }))

      return Component.noop
    })
)

const sides = {
  top: "flex-col",
  bottom: "flex-col-reverse",
  start: "flex-row",
  end: "flex-row-reverse"
} satisfies Record<Side, string>

export interface AnatomyPart {
  /** The `data-anatomy-part` of an element in the component. */
  readonly name: string
  /** Where its name stands. Parts whose names would meet need different sides. */
  readonly side: Side
}

/**
 * A live component with its parts outlined and named. Mark each part with
 * `data-anatomy-part`. It's one picture to a screen reader, so say in
 * `description` what holds what; nothing in it takes focus.
 *
 * `Anatomy(h, { title: "Checkbox anatomy", description: "A root holding a control and a label.", parts: [{ name: "label", side: "bottom" }] }, h.div.attr("data-anatomy-part", "root")...)`
 */
export const Anatomy = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly title: string
    readonly description: string
    readonly parts: ReadonlyArray<AnatomyPart>
    /** The part to pick out. */
    readonly active?: string | undefined
    readonly class?: string | undefined
  },
  component: View.Content<Msg>
) =>
  h.div
    .class(
      cn(
        "group/anatomy bg-muted/50 relative flex w-full items-center justify-center @container overflow-hidden rounded-xl border px-4 py-20",
        "**:data-anatomy-part:outline-muted-foreground/60 **:data-anatomy-part:outline-1 **:data-anatomy-part:outline-offset-3 **:data-anatomy-part:outline-dashed [&_[data-anatomy-part][data-active]]:outline-primary [&_[data-anatomy-part][data-active]]:outline-2 [&_[data-anatomy-part][data-active]]:outline-solid",
        options.class
      )
    )
    .attrs({
      role: "img",
      "aria-label": `${options.title}. ${options.description}`,
      "data-slot": "anatomy"
    })
    .onMount(PlaceCallouts({ active: options.active ?? null }))
    .children(
      h.div.attr("inert", "").children(component),
      ...options.parts.map(({ name, side }) => {
        const vertical = side === "top" || side === "bottom"

        return h.span
          .key(`callout-${name}`)
          .class(
            "group/callout absolute z-10 flex items-center opacity-0 group-data-placed/anatomy:opacity-100 [&[hidden]]:hidden",
            sides[side]
          )
          .attrs({
            "data-anatomy-for": name,
            "data-side": side,
            "data-active": options.active === name ? "" : undefined
          })
          .children(
            h.span
              .class(
                "bg-background text-foreground group-data-active/callout:bg-primary group-data-active/callout:text-primary-foreground rounded-full border px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap @sm:px-2.5 @sm:py-1 @sm:text-xs"
              )
              .children(name),
            h.span.class(
              cn(
                "bg-foreground/60 shrink-0",
                vertical
                  ? "h-(--anatomy-line) w-px"
                  : "h-px w-(--anatomy-line)"
              )
            ),
            h.span.class("bg-foreground -m-0.5 size-1 shrink-0 rounded-full")
          )
      })
    )
