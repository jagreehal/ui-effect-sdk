import { cn } from "@/registry/new-york/lib/utils"
import { Effect } from "effect"
import { Component, Mount } from "effect/ui"
import type { Html } from "effect/ui/html"

/** One line, from the h's first upstroke to the tail of the o. */
const hello =
  "M 10,100 C 30,88 54,52 55,28 C 56,10 42,8 38,24 C 32,48 31,78 29,102 C 32,76 44,58 56,58 C 68,58 65,76 63,88 C 61,100 70,104 82,97 C 98,89 112,78 111,67 C 110,56 97,55 91,68 C 84,84 91,103 107,102 C 130,100 150,54 151,28 C 152,8 138,8 134,26 C 129,48 125,72 127,88 C 128,99 136,104 146,98 C 166,86 184,52 185,28 C 186,8 172,8 168,26 C 163,48 159,72 161,88 C 162,99 170,104 180,98 C 198,87 204,62 225,60 C 206,56 194,70 194,84 C 194,96 202,103 212,103 C 226,103 236,90 236,77 C 236,66 231,60 224,60 C 228,73 245,72 258,62"

/**
 * Ends when the writing does. Under reduced motion nothing is animating, so
 * it ends at once. The animation's own `finished` also counts one that ended
 * before hydration.
 */
const AwaitWriting = Mount.make(
  "HelloEffect.awaitWriting",
  {},
  (svg: SVGSVGElement) =>
    Effect.promise(() =>
      Promise.all(
        svg.getAnimations({ subtree: true }).map(({ finished }) => finished)
      ).catch(() => undefined)
    ).pipe(Effect.as(Component.noop))
)

/**
 * The word hello, written once in the text color, 3.5 seconds a time unless
 * `duration` says otherwise. To write it again, give it a new `.key`:
 * `HelloEffect(h, { onFinish: Message.FinishedHello() }).key(String(model.run))`.
 */
export const HelloEffect = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly class?: string | undefined
    /** Seconds. */
    readonly duration?: number | undefined
    readonly onFinish?: Msg | undefined
  } = {}
) => {
  const { onFinish } = options

  return h.svg
    .class(cn("h-24 w-auto max-w-full", options.class))
    .attrs({
      viewBox: "0 0 268 116",
      role: "img",
      "aria-label": "hello",
      "data-slot": "hello-effect",
      fill: "none"
    })
    .onMount(
      AwaitWriting().pipe(
        Mount.map((nothing) => onFinish ?? nothing)
      )
    )
    .children(
      h.path
        .class(
          "animate-[hello-effect-draw_var(--hello-duration)_ease-in-out_both] motion-reduce:animate-none"
        )
        .attrs({
          d: hello,
          pathLength: "1",
          stroke: "currentColor",
          "stroke-width": "8",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
        .style({
          // Longer than the path by the gap, so no dot shows before the pen lands.
          strokeDasharray: "1 2",
          "--hello-duration": `${options.duration ?? 3.5}s`
        })
    )
}
