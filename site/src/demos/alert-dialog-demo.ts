import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger
} from "ui-effect-sdk/alert-dialog"

export const entries = ["alert-dialog"]

const Message = UiSchema.TaggedEnum({
  ToggledOpen: { open: Schema.Boolean, source: Schema.String },
  DeletedProject: {}
})

export const Demo = Html.component({
  name: "AlertDialogDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    deleted: Schema.Boolean,
    source: Schema.String
  }),
  message: Message
}).make({
  init: () => ({ open: false, deleted: false, source: "none yet" }),
  update: {
    ToggledOpen: ($, { open, source }) =>
      $.evolve({ open: () => open, source: () => source }),
    DeletedProject: ($) => $.evolve({ deleted: () => true })
  },
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      AlertDialog(h)
        .pipe(
          AlertDialog.open(
            model.open,
            (open, { source }) => Message.ToggledOpen({ open, source })
          )
        )
        .children(
          AlertDialogTrigger(h)(
            h.button.attr("type", "button").children("Delete project")
          ),
          AlertDialogBackdrop(h),
          AlertDialogContent(h)(
            h.div.attr("data-slot", "stack").children(
              AlertDialogTitle(h)("Delete this project?"),
              AlertDialogDescription(h)(
                "This deletes the project, its files and its deployment history for everyone on your team."
              )
            ),
            h.div.attr("data-slot", "row").children(
              AlertDialogClose(h)(
                h.button.attr("type", "button").children("Cancel")
              ),
              AlertDialogClose(h).attr("value", "confirm").children(
                h.button
                  .attr("type", "button")
                  .attr("data-variant", "solid")
                  .on("click", Message.DeletedProject())
                  .children("Delete")
              )
            )
          )
        ),
      h.output.attr("data-slot", "output").children(
        `Model: ${model.open ? "open" : "closed"}, project ${
          model.deleted ? "deleted" : "kept"
        }, last change from ${model.source}`
      )
    )
})
