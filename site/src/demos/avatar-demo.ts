import { fileHref } from "#site/routes"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Avatar, AvatarFallback } from "ui-effect-sdk/avatar"

export const entries = ["avatar"]

const people = [
  { name: "Maya Chen", initials: "MC", src: fileHref("avatar.svg") },
  { name: "Omar Haddad", initials: "OH", src: undefined },
  { name: "Leo Brandt", initials: "LB", src: undefined }
]

const Message = UiSchema.TaggedEnum({
  ChangedStatus: { status: Schema.String }
})

export const Demo = Html.component({
  name: "AvatarDemo",
  model: Schema.Struct({ status: Schema.String }),
  message: Message
}).make({
  init: () => ({ status: "loading" }),
  update: {
    ChangedStatus: ($, { status }) => $.evolve({ status: () => status })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "row").children(
        ...people.map((person) =>
          Avatar(h)
            .on("loadingstatuschange", ({ value }) =>
              person.src === undefined
                ? undefined
                : Message.ChangedStatus({ status: String(value) }))
            .children(
              person.src === undefined
                ? null
                : h.img.attr("src", person.src).attr("alt", person.name),
              AvatarFallback(h)(
                h.span.attr("aria-hidden", "true").children(person.initials),
                h.span.attr("data-slot", "visually-hidden").children(
                  person.name
                )
              )
            )
        )
      ),
      h.output.attr("data-slot", "output").children(
        `Model: Maya's image ${model.status}`
      )
    )
})
