import { Icon } from "#site/lib/icon"
import { CheckIcon, ChevronDownIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Avatar, AvatarFallback } from "ui-effect-sdk/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue
} from "ui-effect-sdk/select"

export const entries = ["avatar", "select"]

const Role = Schema.Literals(["Owner", "Editor", "Viewer"])

type Role = typeof Role.Type

const people = [
  { id: "maya", name: "Maya Chen", email: "maya@acme.com", initials: "MC" },
  { id: "omar", name: "Omar Haddad", email: "omar@acme.com", initials: "OH" },
  { id: "leo", name: "Leo Brandt", email: "leo@acme.com", initials: "LB" }
]

const Message = UiSchema.TaggedEnum({
  ChoseRole: { person: Schema.String, role: Role }
})

const Roles = Schema.Record(Schema.String, Role)

const summary = (roles: typeof Roles.Type) => {
  const owners = Object.values(roles).filter((role) => role === "Owner").length

  return `${people.length} members, ${owners} ${
    owners === 1 ? "owner" : "owners"
  }`
}

export const Demo = Html.component({
  name: "ShowcaseTeam",
  model: Schema.Struct({ roles: Roles, refused: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({
    roles: { maya: "Owner", omar: "Editor", leo: "Viewer" } satisfies Record<
      string,
      Role
    >,
    refused: false
  }),
  update: {
    // Refused: the team always keeps an owner.
    ChoseRole: ($, { person, role }) => {
      const roles = { ...$.model.roles, [person]: role }

      return Object.values(roles).includes("Owner")
        ? $.evolve({ roles: () => roles, refused: () => false })
        : $.evolve({ refused: () => true })
    }
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Team members"),
        h.p.class("text-muted-foreground text-sm").children(
          "Your update refuses to remove the last owner."
        )
      ),
      h.ul.class("flex w-full flex-col gap-3").children(
        ...people.map((person) =>
          h.li.key(person.id).class("flex items-center gap-3").children(
            Avatar(h)(
              AvatarFallback(h)(
                h.span.attr("aria-hidden", "true").children(person.initials)
              )
            ),
            h.div.class("flex min-w-0 flex-1 flex-col").children(
              h.span.class("truncate text-sm font-medium").children(
                person.name
              ),
              h.span.class("text-muted-foreground truncate text-xs").children(
                person.email
              )
            ),
            Select(h)
              .pipe(
                Select.value(
                  Role,
                  model.roles[person.id] ?? "Viewer",
                  (role) => Message.ChoseRole({ person: person.id, role })
                )
              )
              .children(
                SelectTrigger(h)(
                  h.button.attrs({
                    type: "button",
                    "aria-label": `Role for ${person.name}`
                  }).children(
                    SelectValue(h),
                    Icon(h, ChevronDownIcon)
                  )
                ),
                SelectContent(h)(
                  ...Role.literals.map((role) =>
                    SelectItem(h).attr("value", role).children(
                      role,
                      SelectItemIndicator(h)(Icon(h, CheckIcon))
                    )
                  )
                )
              )
          )
        )
      ),
      h.output.attr("data-slot", "output").children(
        model.refused
          ? "Refused: the team needs an owner."
          : summary(model.roles)
      )
    )
})
