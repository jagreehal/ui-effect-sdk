import type { IconData } from "@/registry/new-york/lib/icon"
import { Icon } from "@/registry/new-york/lib/icon"
import {
  BlocksIcon,
  CalendarIcon,
  FileTextIcon,
  InboxIcon,
  UserIcon
} from "@/registry/new-york/lib/icons"
import { PauseIcon, PlayIcon } from "@/registry/new-york/lib/more-icons"
import { AnimatedBeam, BeamNode } from "@/registry/new-york/ui/animated-beam"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Source = Schema.Literals(["Mail", "Calendar", "Files"])

const sources: ReadonlyArray<{
  readonly name: typeof Source.Type
  readonly icon: IconData
  readonly bend: number
}> = [
  { name: "Mail", icon: InboxIcon, bend: 20 },
  { name: "Calendar", icon: CalendarIcon, bend: 0 },
  { name: "Files", icon: FileTextIcon, bend: -20 }
]

const AnimatedBeamDemoMessage = UiSchema.TaggedEnum({
  ToggledSource: { source: Source },
  ToggledMotion: {}
})

export const AnimatedBeamDemo = Html.component({
  name: "AnimatedBeamDemo",
  model: Schema.Struct({
    connected: Schema.Array(Source),
    motion: Schema.Literals(["playing", "paused"]),
    note: Schema.String
  }),
  message: AnimatedBeamDemoMessage
}).make({
  init: () => ({
    connected: ["Mail", "Calendar", "Files"] as const,
    motion: "playing" as const,
    note: "Press a source to disconnect it."
  }),
  update: {
    ToggledSource: ($, { source }) => {
      const { connected } = $.model

      if (!connected.includes(source)) {
        return $.evolve({
          connected: () => [...connected, source],
          note: () => `${source} feeds the assistant again.`
        })
      }

      // Refused: an assistant with nothing to read has nothing to say.
      return connected.length === 1
        ? $.evolve({
          note: () => `${source} is the last source, so it stays connected.`
        })
        : $.evolve({
          connected: () => connected.filter((other) => other !== source),
          note: () => `${source} is disconnected.`
        })
    },
    ToggledMotion: ($) =>
      $.evolve({
        motion: (motion) => motion === "playing" ? "paused" : "playing"
      })
  },
  view: (h, model) => {
    const paused = model.motion === "paused"

    return h.div.class("flex w-full max-w-lg flex-col items-center gap-6")
      .children(
        h.div
          .class("relative flex w-full items-center justify-between py-2")
          .children(
            h.div.class("flex flex-col gap-6").children(
              ...sources.map(({ icon, name }) => {
                const connected = model.connected.includes(name)

                return BeamNode(h, { name, class: "border-0" })
                  .key(name)
                  .children(
                    h.button
                      .class(
                        "focus-visible:ring-ring/50 bg-card text-muted-foreground aria-pressed:text-foreground hover:bg-muted grid size-full place-items-center rounded-full border border-dashed outline-none focus-visible:ring-3 aria-pressed:border-solid"
                      )
                      .attrs({
                        type: "button",
                        "aria-label": name,
                        "aria-pressed": connected ? "true" : "false"
                      })
                      .on(
                        "click",
                        AnimatedBeamDemoMessage.ToggledSource({ source: name })
                      )
                      .children(Icon(h, icon))
                  )
              })
            ),
            BeamNode(h, {
              name: "assistant",
              class: "size-16 rounded-2xl [&_svg]:size-7"
            })
              .attrs({ role: "img", "aria-label": "Assistant" })
              .children(Icon(h, BlocksIcon)),
            BeamNode(h, { name: "you" })
              .attrs({ role: "img", "aria-label": "You" })
              .children(Icon(h, UserIcon)),
            ...sources.map(({ bend, name }, index) =>
              model.connected.includes(name) && AnimatedBeam(h, {
                from: name,
                to: "assistant",
                bend,
                delay: index * 0.6,
                paused
              }).key(`${name}-beam`)
            ),
            AnimatedBeam(h, {
              from: "assistant",
              to: "you",
              delay: 1.5,
              paused
            }).key("answer-beam")
          ),
        h.output.class("text-muted-foreground text-center text-sm").children(
          model.note
        ),
        Button(h, {
          variant: "outline",
          size: "sm",
          class: "min-w-20 motion-reduce:hidden"
        })
          .on("click", AnimatedBeamDemoMessage.ToggledMotion())
          .children(
            Icon(h, paused ? PlayIcon : PauseIcon),
            paused ? "Play" : "Pause"
          )
      )
  }
})
