import { Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { OverlayHost } from "ui-effect-sdk/overlays"

// The @ui-sdk/web entries this demo uses. The site imports them once
// hydration has started.
export const entries = ["overlays", "alert-dialog", "toast"]

const Message = UiSchema.TaggedEnum({
  ClickedArchive: {},
  AnsweredArchive: { archived: Schema.Boolean },
  ClickedRestore: {}
})

// confirm() and toast() open into the shared registry that <ui-overlay-host>
// renders. They load on first use, in the browser only.
class AskArchive
  extends Command.Service<AskArchive>()("site/demos/AskArchive", {
    args: {},
    success: Message
  })
{
  static readonly layer = this.toLayer(
    Effect.succeed(() =>
      Effect.promise(async () => {
        const [{ confirm }, { toast }] = await Promise.all([
          import("@ui-sdk/web/alert-dialog"),
          import("@ui-sdk/web/toast")
        ])

        const archived = await confirm({
          title: "Archive Q3 roadmap?",
          description: "It moves to Archived, and you can restore it anytime.",
          confirmLabel: "Archive"
        })

        if (archived) {
          toast.success("Q3 roadmap archived")
        }

        return Message.AnsweredArchive({ archived })
      })
    )
  )
}

export const Demo = Html.component({
  name: "OverlaysDemo",
  model: Schema.Struct({ archived: Schema.Boolean, answer: Schema.String }),
  message: Message
}).make({
  init: () => ({ archived: false, answer: "none yet" }),
  update: {
    ClickedArchive: ($) => $.run(AskArchive.make({})),
    AnsweredArchive: ($, { archived }) =>
      $.evolve({
        archived: () => archived,
        answer: () => (archived ? "archive" : "keep")
      }),
    ClickedRestore: ($) =>
      $.evolve({ archived: () => false, answer: () => "none yet" })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      model.archived
        ? h.button.attr("type", "button").on("click", Message.ClickedRestore())
          .children("Restore project")
        : h.button.attr("type", "button").on("click", Message.ClickedArchive())
          .children("Archive project"),
      h.output.attr("data-slot", "output").children(
        `Model: ${
          model.archived ? "archived" : "active"
        }, last answer ${model.answer}`
      ),
      OverlayHost(h)
    )
}).pipe(Component.provide(AskArchive.layer))
