// Register the elements once, at your app's entry point: import "@ui-sdk/web/alert-dialog"
import { Icon } from "@/registry/new-york/lib/icon"
import { MapIcon, Trash2Icon } from "@/registry/new-york/lib/icons"
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/registry/new-york/ui/alert-dialog"
import { Button } from "@/registry/new-york/ui/button"
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const AlertDialogDemoMessage = UiSchema.TaggedEnum({
  ToggledDelete: { open: Schema.Boolean },
  ClickedDelete: {},
  DeletedLogbook: {},
  ToggledLocation: { open: Schema.Boolean },
  ClickedAllow: {}
})

// Stands in for the request.
const DeleteLogbook = Command.make(
  "AlertDialogDemo/DeleteLogbook",
  {},
  () =>
    Effect.sleep("1200 millis").pipe(
      Effect.as(AlertDialogDemoMessage.DeletedLogbook())
    )
)

export const AlertDialogDemo = Html.component({
  name: "AlertDialogDemo",
  model: Schema.Struct({
    deletion: Schema.Literals(["idle", "asking", "deleting"]),
    asksLocation: Schema.Boolean,
    note: Schema.String
  }),
  message: AlertDialogDemoMessage
}).make({
  init: () => ({
    deletion: "idle" as const,
    asksLocation: false,
    note: "The logbook has 212 entries."
  }),
  update: {
    // Refused while deleting: Escape can't hide a delete that's under way.
    ToggledDelete: ($, { open }) =>
      $.model.deletion === "deleting"
        ? $.model
        : $.evolve({ deletion: () => open ? "asking" : "idle" }),
    ClickedDelete: ($) =>
      $.model.deletion === "asking"
        ? $.evolve({ deletion: () => "deleting" }).run(DeleteLogbook.make())
        : $.model,
    DeletedLogbook: ($) =>
      $.evolve({
        deletion: () => "idle",
        note: () => "The logbook was deleted."
      }),
    ToggledLocation: ($, { open }) => $.evolve({ asksLocation: () => open }),
    ClickedAllow: ($) =>
      $.evolve({
        asksLocation: () => false,
        note: () => "The map follows the boat now."
      })
  },
  view: (h, model) => {
    const deleting = model.deletion === "deleting"

    return h.div.class("flex flex-col items-center gap-3").children(
      h.div.class("flex flex-wrap justify-center gap-2").children(
        AlertDialog(h).key("delete").pipe(
          AlertDialog.open(
            model.deletion !== "idle",
            (open) => AlertDialogDemoMessage.ToggledDelete({ open })
          )
        ).children(
          AlertDialogTrigger(h)(
            Button(h, { variant: "destructive" }).children("Delete logbook")
          ),
          AlertDialogBackdrop(h),
          AlertDialogContent(h).children(
            AlertDialogHeader(h).children(
              AlertDialogMedia(h, {
                class: "bg-destructive/10 text-destructive"
              }).children(Icon(h, Trash2Icon)),
              AlertDialogTitle(h).children("Delete this logbook?"),
              AlertDialogDescription(h).children(
                "All 212 entries go with it, and nobody can bring them back."
              )
            ),
            AlertDialogFooter(h).children(
              AlertDialogClose(h)(
                Button(h, { variant: "outline" })
                  .attr("aria-disabled", deleting ? "true" : undefined)
                  .children("Keep it")
              ),
              Button(h, { variant: "destructive" })
                .attr("aria-disabled", deleting ? "true" : undefined)
                .on("click", AlertDialogDemoMessage.ClickedDelete())
                .children(deleting ? "Deleting…" : "Delete logbook")
            )
          )
        ),
        AlertDialog(h).key("location").pipe(
          AlertDialog.open(
            model.asksLocation,
            (open) => AlertDialogDemoMessage.ToggledLocation({ open })
          )
        ).children(
          AlertDialogTrigger(h)(
            Button(h, { variant: "outline" }).children("Follow my boat")
          ),
          AlertDialogBackdrop(h),
          AlertDialogContent(h, { size: "sm" }).children(
            AlertDialogHeader(h).children(
              AlertDialogMedia(h).children(Icon(h, MapIcon)),
              AlertDialogTitle(h).children("Use your location?"),
              AlertDialogDescription(h).children(
                "The map moves as you do. Turn it off in Settings."
              )
            ),
            AlertDialogFooter(h).children(
              AlertDialogClose(h)(
                Button(h, { variant: "outline" }).children("Not now")
              ),
              Button(h).on("click", AlertDialogDemoMessage.ClickedAllow())
                .children("Allow")
            )
          )
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.note)
    )
  }
})
