import { cn } from "@/registry/new-york/lib/utils"
import type { Html } from "effect/ui/html"

export const personaStates = [
  "idle",
  "listening",
  "thinking",
  "speaking",
  "asleep"
] as const

export type PersonaState = typeof personaStates[number]

export const personaLooks = ["orb", "halo", "glint", "prompt"] as const

export type PersonaLook = typeof personaLooks[number]

const names = {
  idle: "Assistant is ready",
  listening: "Assistant is listening",
  thinking: "Assistant is thinking",
  speaking: "Assistant is speaking",
  asleep: "Assistant is asleep"
} as const

// How the whole body moves. Asleep holds still, so it also stops the motion.
const bodies = {
  idle: "animate-[persona-breathe_4s_ease-in-out_infinite]",
  listening: "scale-95",
  thinking: "animate-[persona-breathe_1.6s_ease-in-out_infinite]",
  speaking: "animate-[persona-speak_0.9s_ease-in-out_infinite]",
  asleep: "scale-85 opacity-40"
} as const

const turning = (state: PersonaState, slow: string) =>
  state === "thinking"
    ? "animate-[persona-turn_2.4s_linear_infinite] motion-reduce:animate-none"
    : cn(slow, state === "asleep" && "[animation-play-state:paused]")

const orb = <Msg>(h: Html.H<Msg>, state: PersonaState) =>
  h.div.class(
    cn(
      "size-full rounded-full bg-[radial-gradient(circle_at_30%_25%,color-mix(in_oklab,var(--foreground),var(--background)_70%),var(--foreground)_75%)]",
      state === "thinking" &&
        "animate-[persona-morph_3s_ease-in-out_infinite] motion-reduce:animate-none"
    )
  )

const halo = <Msg>(h: Html.H<Msg>, state: PersonaState) =>
  h.div.class(
    cn(
      "size-full rounded-full bg-[conic-gradient(from_90deg,var(--foreground),color-mix(in_oklab,var(--foreground),transparent_85%)_50%,var(--foreground))] [mask:radial-gradient(farthest-side,transparent_78%,black_80%)]",
      turning(
        state,
        "animate-[persona-turn_12s_linear_infinite] motion-reduce:animate-none"
      )
    )
  )

const star =
  "M50 4 C54 36 64 46 96 50 C64 54 54 64 50 96 C46 64 36 54 4 50 C36 46 46 36 50 4Z"

const glint = <Msg>(h: Html.H<Msg>, state: PersonaState) =>
  h.svg.attrs({ viewBox: "0 0 120 120", fill: "currentColor" })
    .class("size-full overflow-visible").children(
      h.g.attr("transform", "translate(6 14)").children(
        h.path.attr("d", star).class(
          cn(
            "origin-center [transform-box:fill-box]",
            turning(state, "rotate-12")
          )
        )
      ),
      ...["translate(88 2) scale(.28)", "translate(92 88) scale(.18)"].map((
        transform,
        index
      ) =>
        h.g.key(String(index)).attr("transform", transform).children(
          h.path.attr("d", star).class(
            cn(
              "origin-center [transform-box:fill-box]",
              state !== "asleep" &&
                "animate-[persona-twinkle_2.2s_ease-in-out_infinite] motion-reduce:animate-none",
              index === 1 && "[animation-delay:-1.1s]"
            )
          )
        )
      )
    )

/** A caret at rest, dots for a thought, bars for a voice. */
const mark = (state: PersonaState, index: number) => {
  if (state === "thinking" || state === "speaking") {
    return {
      x: String(50 + index * 11),
      y: state === "thinking" ? "59" : "38",
      width: "7",
      height: state === "thinking" ? "7" : "26",
      rx: "3.5"
    }
  }

  return {
    x: "50",
    y: "59",
    width: index === 0 ? "26" : "0",
    height: "8",
    rx: "4"
  }
}

const prompt = <Msg>(h: Html.H<Msg>, state: PersonaState) =>
  h.svg.attrs({ viewBox: "0 0 100 100" }).class("size-full").children(
    h.rect.attrs({
      x: "4",
      y: "4",
      width: "92",
      height: "92",
      rx: "24",
      fill: "currentColor"
    }),
    h.path.class("stroke-background").attrs({
      d: "M27 34 L43 50 L27 66",
      fill: "none",
      "stroke-width": "9",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }),
    ...[0, 1, 2].map((index) =>
      h.rect.key(String(index)).attrs(mark(state, index)).class(
        cn(
          "fill-background origin-center [transform-box:fill-box] motion-reduce:animate-none",
          state === "thinking" &&
            "animate-[persona-twinkle_1.2s_ease-in-out_infinite]",
          state === "speaking" &&
            "animate-[persona-bar_0.8s_ease-in-out_infinite]",
          index === 1 && "[animation-delay:-0.25s]",
          index === 2 && "[animation-delay:-0.5s]"
        )
      )
    )
  )

const looks = { orb, halo, glint, prompt } as const

/**
 * An avatar that shows what an assistant is doing: `Persona(h, { state: model.phase })`.
 * It fills its box, `size-16` unless `class` says otherwise. Its new name isn't
 * announced as the state changes, so say it in a live region when it matters.
 */
export const Persona = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly state: PersonaState
    readonly look?: PersonaLook | undefined
    readonly class?: string | undefined
  }
) => {
  const { look = "orb", state } = options

  return h.div
    .attrs({ role: "img", "aria-label": names[state], "data-state": state })
    .class(
      cn(
        "text-foreground relative grid size-16 shrink-0 place-items-center",
        options.class
      )
    )
    .children(
      ...(state === "listening"
        ? ["", "[animation-delay:-0.8s]"].map((delay) =>
          h.span.key(`ring${delay}`).class(
            cn(
              "border-foreground/60 absolute inset-[10%] animate-[persona-ripple_1.6s_ease-out_infinite] border motion-reduce:inset-0 motion-reduce:animate-none",
              look === "prompt" ? "rounded-[26%]" : "rounded-full",
              delay
            )
          )
        )
        : []),
      h.div.key("body").class(
        cn(
          "size-[72%] transition-[scale,opacity] duration-700 motion-reduce:animate-none motion-reduce:transition-none",
          bodies[state]
        )
      ).children(looks[look](h, state))
    )
}
