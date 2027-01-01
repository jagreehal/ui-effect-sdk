import { Icon } from "@/registry/new-york/lib/icon"
import { PauseIcon, PlayIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import { Marquee3D } from "@/registry/new-york/ui/marquee-3d"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Marquee3dDemoMessage = UiSchema.TaggedEnum({ ToggledMotion: {} })

// Each tile is a small landscape: a sky, a sun and two hills.
const scenes = [
  { sky: "#fdba74", sun: "#fff7ed", back: "#c2410c", front: "#7c2d12" },
  { sky: "#7dd3fc", sun: "#fef9c3", back: "#0369a1", front: "#0c4a6e" },
  { sky: "#f9a8d4", sun: "#fff1f2", back: "#be185d", front: "#831843" },
  { sky: "#86efac", sun: "#fefce8", back: "#15803d", front: "#14532d" },
  { sky: "#312e81", sun: "#e0e7ff", back: "#4338ca", front: "#1e1b4b" },
  { sky: "#fde68a", sun: "#ffffff", back: "#b45309", front: "#78350f" },
  { sky: "#5eead4", sun: "#f0fdfa", back: "#0f766e", front: "#134e4a" },
  { sky: "#c4b5fd", sun: "#fdf4ff", back: "#7e22ce", front: "#581c87" },
  { sky: "#1e293b", sun: "#fcd34d", back: "#475569", front: "#0f172a" },
  { sky: "#fca5a5", sun: "#fef2f2", back: "#b91c1c", front: "#7f1d1d" },
  { sky: "#bae6fd", sun: "#fdba74", back: "#475569", front: "#334155" },
  { sky: "#fecdd3", sun: "#fb923c", back: "#6d28d9", front: "#4c1d95" }
]

export const Marquee3dDemo = Html.component({
  name: "Marquee3dDemo",
  model: Schema.Struct({ motion: Schema.Literals(["playing", "paused"]) }),
  message: Marquee3dDemoMessage
}).make({
  init: () => ({ motion: "playing" as const }),
  update: {
    ToggledMotion: ($) =>
      $.evolve({
        motion: (motion) => motion === "playing" ? "paused" : "playing"
      })
  },
  view: (h, model) => {
    const paused = model.motion === "paused"

    return h.div.class("relative h-96 w-full overflow-hidden").children(
      Marquee3D(h, {
        class: "h-full",
        paused,
        tiles: scenes.map(({ back, front, sky, sun }, index) =>
          h.svg
            .attrs({
              viewBox: "0 0 80 60",
              preserveAspectRatio: "xMidYMid slice"
            })
            .children(
              h.rect.attrs({ width: "80", height: "60", fill: sky }),
              h.circle.attrs({
                cx: String(16 + (index % 5) * 12),
                cy: String(16 + (index % 3) * 5),
                r: "7",
                fill: sun
              }),
              h.path.attrs({
                d: index % 2 === 0
                  ? "M0 42 L22 20 L40 38 L58 24 L80 44 V60 H0 Z"
                  : "M0 34 Q20 18 42 34 T80 30 V60 H0 Z",
                fill: back
              }),
              h.path.attrs({
                d: index % 2 === 0
                  ? "M0 52 L18 40 L44 54 L66 40 L80 48 V60 H0 Z"
                  : "M0 50 Q26 34 48 48 T80 44 V60 H0 Z",
                fill: front
              })
            )
        )
      }),
      h.div
        .class(
          "pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(closest-side,var(--background)_35%,transparent)] px-8 text-center"
        )
        .children(
          h.p.class("text-2xl font-semibold tracking-tight text-balance")
            .children("Postcards from everywhere"),
          h.p.class("text-muted-foreground max-w-56 text-sm").children(
            "Twelve drawn views, sent by nobody in particular."
          )
        ),
      Button(h, {
        variant: "outline",
        size: "sm",
        class:
          "bg-background dark:bg-background min-w-20 absolute end-0 bottom-0 motion-reduce:hidden"
      })
        .on("click", Marquee3dDemoMessage.ToggledMotion())
        .children(
          Icon(h, paused ? PlayIcon : PauseIcon),
          paused ? "Play" : "Pause"
        )
    )
  }
})
