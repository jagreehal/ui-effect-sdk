import { cn } from "@/registry/new-york/lib/utils"
import { Button } from "@/registry/new-york/ui/button"
import { FloatingPanel } from "@/registry/new-york/ui/floating-panel"
import { InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Flag = Schema.Struct({ name: Schema.String, hue: Schema.Number })

const FloatingPanelDemoMessage = UiSchema.TaggedEnum({
  ClickedFlag: { index: Schema.Number },
  ClosedPanel: {},
  TypedName: { name: Schema.String },
  ChangedHue: { hue: Schema.Number }
})

export const FloatingPanelDemo = Html.component({
  name: "FloatingPanelDemo",
  model: Schema.Struct({
    flags: Schema.Array(Flag),
    chosen: Schema.Number,
    open: Schema.Boolean
  }),
  message: FloatingPanelDemoMessage
}).make({
  init: () => ({
    flags: [
      { name: "Sea", hue: 220 },
      { name: "Moss", hue: 145 },
      { name: "Brick", hue: 25 }
    ],
    chosen: 0,
    open: false
  }),
  update: {
    ClickedFlag: ($, { index }) =>
      $.evolve({ chosen: () => index, open: () => true }),
    ClosedPanel: ($) => $.evolve({ open: () => false }),
    TypedName: ($, { name }) =>
      $.evolve({
        flags: (flags) =>
          flags.map((flag, index) =>
            index === $.model.chosen ? { ...flag, name } : flag
          )
      }),
    ChangedHue: ($, { hue }) =>
      $.evolve({
        flags: (flags) =>
          flags.map((flag, index) =>
            index === $.model.chosen ? { ...flag, hue } : flag
          )
      })
  },
  view: (h, { chosen, flags, open }) => {
    const flag = flags[chosen] ?? { name: "", hue: 0 }

    return h.div.class("flex flex-col items-center gap-3 text-sm").children(
      h.div.class("flex flex-wrap justify-center gap-3").children(
        flags.map(({ hue, name }, index) =>
          Button(h, { variant: "outline" })
            .key(String(index))
            .class(
              cn(
                "h-auto flex-col gap-2 p-2",
                open && index === chosen && "border-ring"
              )
            )
            .on("click", FloatingPanelDemoMessage.ClickedFlag({ index }))
            .children(
              h.span
                .class("h-14 w-20 rounded-md bg-[oklch(0.65_0.15_var(--hue))]")
                .style({ "--hue": String(hue) }),
              h.span.children(name === "" ? "No name" : name)
            )
        )
      ),
      h.p.class("text-muted-foreground").children(
        "Press a flag to edit it. The others still work while the panel is open."
      ),
      FloatingPanel(h, {
        props: { open, title: `Edit ${flag.name}`.trim(), height: 200 },
        slots: {
          body: h.div.class("flex flex-col gap-3").children(
            h.div.class("flex flex-col gap-1.5").children(
              Label(h).attr("for", h.id("name")).children("Name"),
              InputControl(h).id(h.id("name")).attr("type", "text")
                .value(flag.name)
                .on(
                  "input",
                  ({ value }) =>
                    FloatingPanelDemoMessage.TypedName({ name: value })
                )
            ),
            h.div.class("flex flex-col gap-1.5").children(
              Label(h).attr("for", h.id("hue")).children(`Hue ${flag.hue}`),
              h.input.id(h.id("hue"))
                .class("accent-primary w-full")
                .attrs({ type: "range", min: "0", max: "360" })
                .value(String(flag.hue))
                .on(
                  "input",
                  ({ value }) =>
                    FloatingPanelDemoMessage.ChangedHue({ hue: Number(value) })
                )
            )
          )
        },
        onEmit: { Closed: () => FloatingPanelDemoMessage.ClosedPanel() }
      })
    )
  }
})
