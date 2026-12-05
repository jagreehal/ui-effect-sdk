import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, FieldLabel } from "ui-effect-sdk/field"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem
} from "ui-effect-sdk/segmented-control"
import { Switch, SwitchThumb } from "ui-effect-sdk/switch"

export const entries = ["switch", "segmented-control", "field"]

const Digest = Schema.Literals(["daily", "weekly", "never"])

const Message = UiSchema.TaggedEnum({
  ToggledEmail: { on: Schema.Boolean },
  ToggledMentions: { on: Schema.Boolean },
  ChoseDigest: { digest: Schema.NullOr(Schema.String) }
})

const isDigest = Schema.is(Digest)

const emailNote = (on: boolean, mentionsWereOn: boolean) => {
  if (on) {
    return "Email on. Mentions can be turned on again."
  }

  return mentionsWereOn
    ? "Email off, so update turned mentions off too."
    : "Email off."
}

export const Demo = Html.component({
  name: "ShowcaseSettings",
  model: Schema.Struct({
    email: Schema.Boolean,
    mentions: Schema.Boolean,
    digest: Digest,
    note: Schema.String
  }),
  message: Message
}).make({
  init: () => ({
    email: true,
    mentions: true,
    digest: "weekly" as const,
    note: "Try turning email off."
  }),
  update: {
    // Email off turns mentions off with it, and says so.
    ToggledEmail: ($, { on }) =>
      $.evolve({
        email: () => on,
        mentions: (mentions) => on && mentions,
        note: () => emailNote(on, $.model.mentions)
      }),
    // Refused while email is off.
    ToggledMentions: ($, { on }) =>
      $.model.email
        ? $.evolve({
          mentions: () => on,
          note: () => on ? "Mentions on." : "Mentions off."
        })
        : $.evolve({ note: () => "Refused: mentions need email on." }),
    ChoseDigest: ($, { digest }) =>
      isDigest(digest)
        ? $.evolve({
          digest: () => digest,
          note: () => `Digest: ${digest}.`
        })
        : $.model
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").class("w-full").children(
      h.div.class("flex flex-col gap-1").children(
        h.h3.class("text-base font-semibold").children("Notifications"),
        h.p.class("text-muted-foreground text-sm").children(
          "Mentions need email. Turning email off turns them off too."
        )
      ),
      h.label.attr("data-slot", "label").class("w-full justify-between")
        .children(
          "Email",
          Switch(h)
            .pipe(
              Switch.checked(model.email, (on) => Message.ToggledEmail({ on }))
            )
            .children(SwitchThumb(h))
        ),
      h.label.attr("data-slot", "label").class("w-full justify-between")
        .children(
          "Mentions",
          Switch(h)
            .pipe(
              Switch.checked(
                model.mentions,
                (on) => Message.ToggledMentions({ on })
              )
            )
            .children(SwitchThumb(h))
        ),
      Field(h)(
        FieldLabel(h)("Digest"),
        SegmentedControl(h)
          .pipe(
            SegmentedControl.value(
              model.digest,
              (digest) => Message.ChoseDigest({ digest })
            )
          )
          .children(
            SegmentedControlIndicator(h),
            ...Digest.literals.map((digest) =>
              SegmentedControlItem(h).attr("value", digest).children(digest)
            )
          )
      ),
      h.p
        .class("text-muted-foreground text-sm")
        .attrs({ role: "status", "data-testid": "settings-note" })
        .children(model.note)
    )
})
