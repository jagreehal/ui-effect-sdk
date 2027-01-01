import { Prose } from "@/registry/new-york/ui/prose"
import { Schema } from "effect"
import { Html } from "effect/ui/html"

export const ProseDemo = Html.component({
  name: "ProseDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Prose(h, { class: "w-full max-w-xl" }).children(
      h.h2("The lighthouse that kept bees"),
      h.p(
        "Nobody planned it. A swarm settled in the lamp room one May, and the keeper, who had been told to expect ",
        h.em("fog"),
        ", wrote in the log that the light was ",
        h.strong("humming"),
        "."
      ),
      h.h3("What the log says"),
      h.blockquote(
        h.p("Wind south-west. Visibility good. Honey on the stairs again.")
      ),
      h.p(
        "The entries run for eleven years. They are typed up in ",
        h.code("logs/lamp-room.txt"),
        ", and there is an ",
        h.a.attr("href", "#installation").children("index by season"),
        "."
      ),
      h.h3("How to keep a swarm by the sea"),
      h.ul(
        h.li("Face the hive away from the salt wind."),
        h.li("Plant thrift and clover on the landward side."),
        h.li("Leave them the autumn honey.")
      ),
      h.table(
        h.thead(h.tr(h.th("Year"), h.th("Jars"), h.th("Ships guided"))),
        h.tbody(
          h.tr(h.td("First"), h.td("4"), h.td("212")),
          h.tr(h.td("Fifth"), h.td("31"), h.td("240")),
          h.tr(h.td("Last"), h.td("58"), h.td("198"))
        )
      ),
      h.p(
        "The lamp is electric now, and needs no keeper. The bees stayed."
      )
    )
})
