import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  TransferList,
  TransferListAssign,
  TransferListAssigned,
  TransferListAssignedLabel,
  TransferListAssignedOption,
  TransferListAvailable,
  TransferListAvailableLabel,
  TransferListAvailableOption,
  TransferListStatus,
  TransferListUnassign
} from "./transfer-list/TransferList.ts"

const PersonId = Schema.Literals([
  "ada",
  "alan",
  "barbara",
  "edsger",
  "grace",
  "katherine",
  "margaret"
])

type PersonId = typeof PersonId.Type

const names: Record<PersonId, string> = {
  ada: "Ada Lovelace",
  alan: "Alan Turing",
  barbara: "Barbara Liskov",
  edsger: "Edsger Dijkstra",
  grace: "Grace Hopper",
  katherine: "Katherine Johnson",
  margaret: "Margaret Hamilton"
}

export const owner: PersonId = "ada"

export const maxAssigned = 4

const People = Schema.Array(PersonId)

export const Message = UiSchema.TaggedEnum({
  RequestedTeam: { assigned: People, source: Schema.String }
})

const list = new Intl.ListFormat("en", { type: "conjunction" })

const named = (people: ReadonlyArray<PersonId>) =>
  list.format(people.map((person) => names[person]))

export const ProjectTeam = Html.component({
  name: "ProjectTeam",
  model: Schema.Struct({
    assigned: People,
    refused: Schema.Boolean,
    status: Schema.String
  }),
  message: Message
}).make({
  init: () => ({
    assigned: [owner, "grace"],
    refused: false,
    status: `Assign up to ${maxAssigned} people.`
  }),
  update: {
    // A move is all or nothing: one person it can't take refuses the rest.
    RequestedTeam: ($, { assigned: requested, source }) => {
      const { assigned } = $.model
      const next = [...new Set(requested)]
      const added = next.filter((person) => !assigned.includes(person))
      const removed = assigned.filter((person) => !next.includes(person))

      const refuse = (why: string) =>
        $.evolve({
          refused: true,
          status: source === "agent"
            ? `Refused the agent's move: ${why}`
            : `Nobody moved: ${why}`
        })

      if (removed.includes(owner)) {
        return refuse(`${names[owner]} is the owner and can't be removed.`)
      }

      if (next.length > maxAssigned) {
        return refuse(
          `at most ${maxAssigned} people can be assigned, and this would make ${next.length}.`
        )
      }

      if (added.length === 0 && removed.length === 0) {
        return $.evolve({ refused: false, status: "Nobody needed to move." })
      }

      return $.evolve({
        assigned: next,
        refused: false,
        status: [
          added.length > 0 ? `Assigned ${named(added)}.` : "",
          removed.length > 0 ? `Removed ${named(removed)}.` : ""
        ].filter(Boolean).join(" ")
      })
    }
  },
  view: (h, model) =>
    TransferList(h)
      .attr("aria-label", "Project team")
      .pipe(
        TransferList.value.as(
          People,
          model.assigned,
          (assigned, { source }) => Message.RequestedTeam({ assigned, source })
        )
      )
      .children(
        h.div.class("panel").children(
          TransferListAvailableLabel(h)("Available"),
          TransferListAvailable(h).children(
            PersonId.literals
              .filter((person) => !model.assigned.includes(person))
              .map((person) =>
                TransferListAvailableOption(h)
                  .key(person)
                  .attr("value", person)
                  .children(names[person])
              )
          )
        ),
        h.div.class("moves").children(
          TransferListAssign(h)(h.button("Assign selected")),
          TransferListUnassign(h)(h.button("Remove selected"))
        ),
        h.div.class("panel").children(
          TransferListAssignedLabel(h)("Assigned"),
          TransferListAssigned(h).children(
            model.assigned.map((person) =>
              TransferListAssignedOption(h)
                .key(person)
                .attr("value", person)
                .attr("label", names[person])
                .children(
                  names[person],
                  person === owner
                    ? h.span.class("badge").children("Owner")
                    : null
                )
            )
          ),
          h.p.class("count").attr("data-testid", "count").children(
            `${model.assigned.length} of ${maxAssigned} assigned`
          )
        ),
        TransferListStatus(h)
          .refused(model.refused)
          .children(model.status)
      )
})
