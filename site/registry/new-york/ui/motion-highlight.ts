import { cn } from "@/registry/new-york/lib/utils"
import { Effect, Schema, Stream } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

const itemSelector = "[data-motion-item]"

/** Lays the highlight, the root's first child, over the item it belongs to. */
const FollowItem = Mount.make(
  "MotionHighlight.follow",
  { args: { value: Schema.NullOr(Schema.String), hover: Schema.Boolean } },
  (root: HTMLElement, args, changes) =>
    Effect.gen(function*() {
      let current = args
      let pointed: Element | null = null

      const move = () => {
        const highlight = root.firstElementChild

        const chosen = [...root.querySelectorAll<HTMLElement>(itemSelector)]
          .find((item) => item.dataset.motionItem === current.value)

        const target = pointed?.isConnected === true ? pointed : chosen

        if (!(highlight instanceof HTMLElement)) {
          return
        }

        if (target === undefined) {
          highlight.removeAttribute("data-shown")

          return
        }

        const box = target.getBoundingClientRect()
        const frame = root.getBoundingClientRect()

        highlight.style.width = `${box.width}px`
        highlight.style.height = `${box.height}px`
        highlight.style.translate = `${
          box.x - frame.x - root.clientLeft + root.scrollLeft
        }px ${box.y - frame.y - root.clientTop + root.scrollTop}px`
        // Laid out here first, so a hidden highlight appears in place instead of flying in.
        highlight.getBoundingClientRect()
        highlight.toggleAttribute("data-shown", true)
      }

      const point = (target: EventTarget | null) => {
        pointed = current.hover && target instanceof Element
          ? target.closest(itemSelector)
          : null
        move()
      }

      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const listening = new AbortController()
          const { signal } = listening
          const resize = new ResizeObserver(move)

          root.addEventListener("pointerover", ({ target }) => point(target), {
            signal
          })
          root.addEventListener("pointerleave", () => point(null), { signal })
          root.addEventListener("focusin", ({ target }) => {
            if (target instanceof Element && target.matches(":focus-visible")) {
              point(target)
            }
          }, { signal })
          root.addEventListener("focusout", ({ relatedTarget }) => {
            // Between two items `focusin` moves it, so it slides.
            if (
              !(relatedTarget instanceof Node && root.contains(relatedTarget))
            ) {
              point(null)
            }
          }, { signal })
          resize.observe(root)

          for (const item of root.querySelectorAll(itemSelector)) {
            resize.observe(item)
          }

          return { listening, resize }
        }),
        ({ listening, resize }) =>
          Effect.sync(() => {
            listening.abort()
            resize.disconnect()
          })
      )

      yield* Stream.runForEach(changes, (next) =>
        Effect.sync(() => {
          current = next
          move()
        }))

      return Component.noop
    })
)

interface ClassOption {
  readonly class?: string | undefined
}

/**
 * A group with one background that slides between its items. It rests on the
 * item whose `value` you pass, or hides at `null`; with `hover` it also
 * follows the pointer and the keyboard. It only draws, so mark the chosen
 * item yourself with `aria-pressed` or `aria-current`:
 *
 * `MotionHighlight(h, { value: model.tab, hover: true }).children(MotionHighlightBackground(h), h.button.attr("data-motion-item", "home")...)`
 */
export const MotionHighlight = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption & {
    readonly value: string | null
    readonly hover?: boolean | undefined
  }
) =>
  h.div
    .class(cn("relative isolate", options.class))
    .attr("data-slot", "motion-highlight")
    .onMount(
      FollowItem({ value: options.value, hover: options.hover === true })
    )

/** The background itself, the group's first child. Its classes set the color and corners. */
export const MotionHighlightBackground = <Msg>(
  h: Html.H<Msg>,
  options: ClassOption = {}
) =>
  h.span
    .class(
      cn(
        "bg-muted pointer-events-none absolute top-0 left-0 -z-10 rounded-md opacity-0 transition-opacity duration-200 ease-out data-shown:opacity-100 data-shown:transition-[translate,width,height,opacity] motion-reduce:transition-none motion-reduce:data-shown:transition-none",
        options.class
      )
    )
    .attrs({
      "aria-hidden": "true",
      "data-slot": "motion-highlight-background"
    })
