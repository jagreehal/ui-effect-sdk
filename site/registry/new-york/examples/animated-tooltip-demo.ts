// Register the elements once, at your app's entry point: import "@ui-sdk/web/tooltip"
import {
  AnimatedTooltip,
  AnimatedTooltipItem
} from "@/registry/new-york/ui/animated-tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const limit = 2

const people = [
  {
    name: "Noor Haddad",
    role: "Accessibility",
    initials: "NH",
    paint: "bg-linear-to-br from-orange-700 to-rose-800"
  },
  {
    name: "Leo Marsh",
    role: "Design systems",
    initials: "LM",
    paint: "bg-linear-to-br from-sky-700 to-indigo-800"
  },
  {
    name: "Wanjiru Kamau",
    role: "Platform",
    initials: "WK",
    paint: "bg-linear-to-br from-emerald-700 to-teal-900"
  },
  {
    name: "Sofia Lindqvist",
    role: "Release manager",
    initials: "SL",
    paint: "bg-linear-to-br from-fuchsia-700 to-purple-900"
  }
]

const AnimatedTooltipDemoMessage = UiSchema.TaggedEnum({
  ToggledReviewer: { name: Schema.String }
})

export const AnimatedTooltipDemo = Html.component({
  name: "AnimatedTooltipDemo",
  model: Schema.Struct({
    reviewers: Schema.Array(Schema.String),
    note: Schema.String
  }),
  message: AnimatedTooltipDemoMessage
}).make({
  init: () => ({ reviewers: [], note: "Press someone to ask for a review." }),
  update: {
    ToggledReviewer: ($, { name }) => {
      const { reviewers } = $.model

      if (reviewers.includes(name)) {
        return $.evolve({
          reviewers: () => reviewers.filter((other) => other !== name),
          note: () => `${name} is no longer a reviewer.`
        })
      }

      // Refused: two reviewers are enough for one change.
      return reviewers.length === limit
        ? $.evolve({
          note: () => `${limit} reviewers at most, so ${name} wasn't asked.`
        })
        : $.evolve({
          reviewers: () => [...reviewers, name],
          note: () => `Asked ${name} for a review.`
        })
    }
  },
  view: (h, model) =>
    h.div.class("flex flex-col items-center gap-4 pt-16").children(
      AnimatedTooltip(h).children(
        ...people.map(({ initials, name, paint, role }) =>
          AnimatedTooltipItem(
            h,
            { name, role },
            h.button
              .class(
                "ring-background focus-visible:ring-ring aria-pressed:outline-primary grid size-12 cursor-pointer place-items-center rounded-full text-sm font-medium text-white ring-2 outline-2 outline-offset-2 outline-transparent focus-visible:ring-3",
                paint
              )
              .attrs({
                type: "button",
                "aria-label": name,
                "aria-pressed": model.reviewers.includes(name)
                  ? "true"
                  : "false"
              })
              .on(
                "click",
                AnimatedTooltipDemoMessage.ToggledReviewer({ name })
              )
              .children(initials)
          ).key(name)
        )
      ),
      h.output.class("text-muted-foreground text-center text-sm").children(
        model.note
      )
    )
})
