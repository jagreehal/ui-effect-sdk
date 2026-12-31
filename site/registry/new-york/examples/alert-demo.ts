import { Icon } from "@/registry/new-york/lib/icon"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon
} from "@/registry/new-york/lib/icons"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle
} from "@/registry/new-york/ui/alert"
import { Button } from "@/registry/new-york/ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const AlertDemoMessage = UiSchema.TaggedEnum({
  ClickedRetry: {},
  ClickedUndo: {}
})

export const AlertDemo = Html.component({
  name: "AlertDemo",
  model: Schema.Struct({ backup: Schema.Literals(["failed", "saved"]) }),
  message: AlertDemoMessage
}).make({
  init: () => ({ backup: "failed" as const }),
  update: {
    ClickedRetry: ($) => $.evolve({ backup: () => "saved" as const }),
    ClickedUndo: ($) => $.evolve({ backup: () => "failed" as const })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md flex-col gap-3").children(
      Alert(h).attr("role", "status").children(
        Icon(h, InfoIcon),
        AlertTitle(h).children("Backups run every night"),
        AlertDescription(h).children(
          "The next one starts at 02:00. You can keep working while it runs."
        )
      ),
      model.backup === "failed"
        ? Alert(h, { variant: "destructive" }).key("failed").children(
          Icon(h, CircleAlertIcon),
          AlertTitle(h).children("Last night's backup failed"),
          AlertDescription(h).children(
            "The drive was disconnected. Plug it in, then try again."
          ),
          AlertAction(h).children(
            Button(h, { variant: "outline", size: "xs" })
              .on("click", AlertDemoMessage.ClickedRetry())
              .children("Retry")
          )
        )
        : Alert(h).key("saved").children(
          Icon(h, CircleCheckIcon),
          AlertTitle(h).children("Backup saved"),
          AlertDescription(h).children("312 files are safe on the drive."),
          AlertAction(h).children(
            Button(h, { variant: "ghost", size: "xs" })
              .on("click", AlertDemoMessage.ClickedUndo())
              .children("Undo")
          )
        )
    )
})
