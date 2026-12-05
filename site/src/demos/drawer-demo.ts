import { Icon } from "#site/lib/icon"
import { MinusIcon, PlusIcon } from "#site/lib/icons"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger
} from "ui-effect-sdk/drawer"

export const entries = ["drawer"]

const MIN = 200

const MAX = 400

const STEP = 10

const Message = UiSchema.TaggedEnum({
  ToggledDrawer: { open: Schema.Boolean, source: Schema.String },
  ChangedDraft: { calories: Schema.Number },
  SavedGoal: {}
})

export const Demo = Html.component({
  name: "DrawerDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    draft: Schema.Number,
    goal: Schema.Number,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: false, draft: 350, goal: 350, source: "none yet" }),
  update: {
    // Opening starts the draft from the saved goal.
    ToggledDrawer: ($, { open, source }) =>
      $.evolve({
        open: () => open,
        source: () => source,
        draft: (draft) => (open ? $.model.goal : draft)
      }),
    ChangedDraft: ($, { calories }) =>
      $.evolve({ draft: () => Math.min(MAX, Math.max(MIN, calories)) }),
    SavedGoal: ($) => $.evolve({ goal: () => $.model.draft })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      Drawer(h)
        .pipe(
          Drawer.open(
            model.open,
            (open, { source }) => Message.ToggledDrawer({ open, source })
          )
        )
        .children(
          DrawerTrigger(h)(
            h.button.attr("type", "button").children("Set daily goal")
          ),
          DrawerBackdrop(h).attr("hidden", ""),
          DrawerContent(h).attr("hidden", "").children(
            h.div.attr("data-slot", "grip").attr("aria-hidden", "true"),
            h.div.attr("data-slot", "stack").children(
              DrawerTitle(h)("Move goal"),
              DrawerDescription(h)("Set your daily activity goal.")
            ),
            h.div.attr("data-slot", "row").class("justify-between").children(
              h.button
                .attrs({ type: "button", "aria-label": "Decrease" })
                .prop("disabled", model.draft <= MIN)
                .on(
                  "click",
                  Message.ChangedDraft({ calories: model.draft - STEP })
                )
                .children(Icon(h, MinusIcon)),
              h.div.class("flex flex-1 flex-col items-center").children(
                h.div.attr("aria-live", "polite").class(
                  "text-4xl font-semibold tabular-nums"
                ).children(
                  String(model.draft)
                ),
                h.div.attr("data-slot", "hint").children("Calories/day")
              ),
              h.button
                .attrs({ type: "button", "aria-label": "Increase" })
                .prop("disabled", model.draft >= MAX)
                .on(
                  "click",
                  Message.ChangedDraft({ calories: model.draft + STEP })
                )
                .children(Icon(h, PlusIcon))
            ),
            h.div.attr("data-slot", "stack").children(
              DrawerClose(h)(
                h.button
                  .attrs({ type: "button", "data-variant": "solid" })
                  .on("click", Message.SavedGoal())
                  .children("Submit")
              ),
              DrawerClose(h)(h.button.attr("type", "button").children("Cancel"))
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: goal ${model.goal}, draft ${model.draft}, ${
          model.open ? "open" : "closed"
        } from ${model.source}`
      )
    )
})
