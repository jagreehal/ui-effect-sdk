import { Button } from "@/registry/new-york/ui/button"
import {
  Persona,
  personaLooks,
  personaStates
} from "@/registry/new-york/ui/persona"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const State = Schema.Literals(personaStates)

const words = {
  idle: "Ready when you are.",
  listening: "Listening to you.",
  thinking: "Working on an answer.",
  speaking: "Answering.",
  asleep: "Asleep, and holding still."
} as const

const PersonaDemoMessage = UiSchema.TaggedEnum({
  ChoseState: { state: State }
})

export const PersonaDemo = Html.component({
  name: "PersonaDemo",
  model: Schema.Struct({ state: State }),
  message: PersonaDemoMessage
}).make({
  init: () => ({ state: "listening" }),
  update: {
    ChoseState: ($, { state }) => $.evolve({ state: () => state })
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-6").children(
      h.div.class("grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4").children(
        personaLooks.map((look) =>
          h.figure.key(look).class("flex flex-col items-center gap-2")
            .children(
              Persona(h, { state: model.state, look, class: "size-24" }),
              h.figcaption.class("text-muted-foreground text-sm capitalize")
                .children(look)
            )
        )
      ),
      h.div.attrs({ role: "group", "aria-label": "State" })
        .class("flex flex-wrap justify-center gap-2")
        .children(
          personaStates.map((state) =>
            Button(h, {
              variant: state === model.state ? "default" : "outline",
              size: "sm",
              class: "capitalize"
            })
              .key(state)
              .attr("aria-pressed", state === model.state ? "true" : "false")
              .on("click", PersonaDemoMessage.ChoseState({ state }))
              .children(state)
          )
        ),
      h.output.class("text-muted-foreground text-sm").children(
        words[model.state]
      )
    )
})
