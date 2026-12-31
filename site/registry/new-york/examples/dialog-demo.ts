// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/dialog" and import "@ui-sdk/web/input"
import { Button } from "@/registry/new-york/ui/button"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/registry/new-york/ui/dialog"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const DialogDemoMessage = UiSchema.TaggedEnum({
  ToggledDialog: { open: Schema.Boolean },
  TypedName: { draft: Schema.String },
  ClickedSave: {}
})

export const DialogDemo = Html.component({
  name: "DialogDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    name: Schema.String,
    draft: Schema.String
  }),
  message: DialogDemoMessage
}).make({
  init: () => ({ open: false, name: "Kofi Mensah", draft: "Kofi Mensah" }),
  update: {
    // Each opening starts from the saved name, so a cancelled draft is gone.
    ToggledDialog: ($, { open }) =>
      $.evolve({ open: () => open, draft: () => $.model.name }),
    TypedName: ($, { draft }) => $.evolve({ draft: () => draft }),
    // Refused: a name can't be blank. The dialog stays open and says so.
    ClickedSave: ($) =>
      $.model.draft.trim() === ""
        ? $.model
        : $.evolve({ open: () => false, name: () => $.model.draft.trim() })
  },
  view: (h, model) => {
    const blank = model.draft.trim() === ""

    return h.div.class("flex flex-col items-center gap-3").children(
      Dialog(h).pipe(
        Dialog.open(
          model.open,
          (open) => DialogDemoMessage.ToggledDialog({ open })
        )
      ).children(
        DialogTrigger(h)(
          Button(h, { variant: "outline" }).children("Edit profile")
        ),
        DialogBackdrop(h),
        DialogContent(h).children(
          DialogHeader(h).children(
            DialogTitle(h).children("Edit profile"),
            DialogDescription(h).children("Change the name on your profile.")
          ),
          h.div.class("grid gap-2").children(
            Label(h).attr("for", h.id("name")).children("Name"),
            Input.text(h, {
              input: InputControl(h).attrs({
                id: h.id("name"),
                "aria-invalid": blank ? "true" : undefined,
                "aria-describedby": blank ? h.id("error") : undefined
              }),
              value: model.draft,
              onChange: (draft) => DialogDemoMessage.TypedName({ draft })
            }),
            blank &&
              h.p.class("text-destructive text-sm").attr("id", h.id("error"))
                .children("A name can't be blank.")
          ),
          DialogFooter(h).children(
            DialogClose(h)(
              Button(h, { variant: "outline" }).children("Cancel")
            ),
            Button(h).on("click", DialogDemoMessage.ClickedSave()).children(
              "Save"
            )
          ),
          DialogCloseButton(h)
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(
        `Saved name: ${model.name}`
      )
    )
  }
})
