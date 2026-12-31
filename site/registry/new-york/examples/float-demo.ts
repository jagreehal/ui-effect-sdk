import { Icon } from "@/registry/new-york/lib/icon"
import { BellIcon, XIcon } from "@/registry/new-york/lib/icons"
import { Badge } from "@/registry/new-york/ui/badge"
import { Button } from "@/registry/new-york/ui/button"
import { Float } from "@/registry/new-york/ui/float"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const FloatDemoMessage = UiSchema.TaggedEnum({
  ReadNotifications: {},
  RemovedMember: { name: Schema.String }
})

const members = [
  { name: "Yusuf", paint: "bg-sky-800" },
  { name: "Freya", paint: "bg-rose-800" },
  { name: "Mateo", paint: "bg-emerald-800" }
]

export const FloatDemo = Html.component({
  name: "FloatDemo",
  model: Schema.Struct({
    unread: Schema.Number,
    members: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: FloatDemoMessage
}).make({
  init: () => ({
    unread: 12,
    members: members.map(({ name }) => name),
    note: "Yusuf owns this project."
  }),
  update: {
    ReadNotifications: ($) =>
      $.evolve({ unread: () => 0, note: () => "Everything is read." }),
    RemovedMember: ($, { name }) =>
      name === "Yusuf"
        // Refused: a project has to have an owner.
        ? $.evolve({ note: () => "Yusuf owns this project, so he stays." })
        : $.evolve({
          members: (names) => names.filter((other) => other !== name),
          note: () => `${name} left the project.`
        })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-8").children(
      h.div.class("flex items-center gap-6 sm:gap-10").children(
        h.div.class("relative w-fit").children(
          Button(h, { variant: "outline", size: "icon-lg" })
            .attr("aria-label", `Notifications, ${model.unread} unread`)
            .on("click", FloatDemoMessage.ReadNotifications())
            .children(Icon(h, BellIcon)),
          model.unread > 0 && Float(h)
            .class("pointer-events-none")
            .attr("aria-hidden", "true")
            .children(
              Badge(h, { class: "px-1.5 tabular-nums" }).children(
                model.unread > 9 ? "9+" : String(model.unread)
              )
            )
        ),
        ...members.map(({ name, paint }) =>
          model.members.includes(name) && h.div
            .key(name)
            .class(
              "relative grid size-12 place-items-center rounded-xl font-medium text-white",
              paint
            )
            .children(
              name.slice(0, 1),
              Float(h).children(
                Button(h, {
                  variant: "outline",
                  size: "icon-xs",
                  class:
                    "bg-background dark:bg-background text-foreground rounded-full"
                })
                  .attr("aria-label", `Remove ${name}`)
                  .on("click", FloatDemoMessage.RemovedMember({ name }))
                  .children(Icon(h, XIcon))
              ),
              name === "Yusuf" && Float(h, { placement: "bottom-center" })
                .children(Badge(h, { variant: "secondary" }).children("Owner"))
            )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
})
