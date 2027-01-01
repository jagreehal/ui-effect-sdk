import { Icon } from "@/registry/new-york/lib/icon"
import {
  AudioWaveformIcon,
  BlocksIcon,
  CommandIcon,
  FootprintsIcon,
  GalleryVerticalEndIcon,
  GlobeIcon,
  TelescopeIcon,
  WavesIcon
} from "@/registry/new-york/lib/icons"
import { PauseIcon, PlayIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import { Marquee } from "@/registry/new-york/ui/marquee"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const MarqueeDemoMessage = UiSchema.TaggedEnum({
  ToggledMotion: {},
  ToggledDirection: {},
  ToggledOrientation: {}
})

const customers = [
  { name: "Tidewater", icon: WavesIcon },
  { name: "Lookout", icon: TelescopeIcon },
  { name: "Halyard", icon: CommandIcon },
  { name: "Footfall", icon: FootprintsIcon },
  { name: "Evensong", icon: AudioWaveformIcon },
  { name: "Brickyard", icon: BlocksIcon },
  { name: "Meridian", icon: GlobeIcon },
  { name: "Longshelf", icon: GalleryVerticalEndIcon }
]

export const MarqueeDemo = Html.component({
  name: "MarqueeDemo",
  model: Schema.Struct({
    motion: Schema.Literals(["playing", "paused"]),
    direction: Schema.Literals(["forward", "reverse"]),
    orientation: Schema.Literals(["row", "column"])
  }),
  message: MarqueeDemoMessage
}).make({
  init: () => ({
    motion: "playing" as const,
    direction: "forward" as const,
    orientation: "row" as const
  }),
  update: {
    ToggledMotion: ($) =>
      $.evolve({
        motion: (motion) => motion === "playing" ? "paused" : "playing"
      }),
    ToggledDirection: ($) =>
      $.evolve({
        direction: (direction) =>
          direction === "forward" ? "reverse" : "forward"
      }),
    ToggledOrientation: ($) =>
      $.evolve({
        orientation: (orientation) => orientation === "row" ? "column" : "row"
      })
  },
  view: (h, model) => {
    const paused = model.motion === "paused"

    return h.div.class("flex w-full min-w-0 flex-col items-center gap-6")
      .children(
        h.div.class("flex h-64 w-full items-center justify-center").children(
          Marquee(h, {
            label: "Customers",
            paused,
            reverse: model.direction === "reverse",
            vertical: model.orientation === "column",
            class: model.orientation === "column" ? "h-full w-48" : undefined,
            items: customers.map(({ icon, name }) =>
              h.div
                .key(name)
                .class(
                  "bg-card flex w-44 shrink-0 items-center justify-center gap-2 rounded-xl border px-5 py-4 font-medium [&_svg]:size-5"
                )
                .children(Icon(h, icon), name)
            )
          })
        ),
        h.div.class("flex flex-wrap justify-center gap-2").children(
          Button(h, {
            variant: "outline",
            class: "min-w-22 motion-reduce:hidden"
          })
            .on("click", MarqueeDemoMessage.ToggledMotion())
            .children(
              Icon(h, paused ? PlayIcon : PauseIcon),
              paused ? "Play" : "Pause"
            ),
          Button(h, {
            variant: "outline",
            class: "aria-pressed:bg-muted dark:aria-pressed:bg-input"
          })
            .attr(
              "aria-pressed",
              model.direction === "reverse" ? "true" : "false"
            )
            .on("click", MarqueeDemoMessage.ToggledDirection())
            .children("Reverse"),
          Button(h, {
            variant: "outline",
            class: "aria-pressed:bg-muted dark:aria-pressed:bg-input"
          })
            .attr(
              "aria-pressed",
              model.orientation === "column" ? "true" : "false"
            )
            .on("click", MarqueeDemoMessage.ToggledOrientation())
            .children("Vertical")
        )
      )
  }
})
