// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/dialog" and import "@ui-sdk/web/input"
import { Button } from "@/registry/new-york/ui/button"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import type { SheetSide } from "@/registry/new-york/ui/sheet"
import {
  Sheet,
  SheetBackdrop,
  SheetBody,
  SheetClose,
  SheetCloseButton,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from "@/registry/new-york/ui/sheet"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Side = Schema.Literals(["start", "end", "top", "bottom"])

const sides: ReadonlyArray<readonly [SheetSide, string]> = [
  ["start", "Left"],
  ["end", "Right"],
  ["top", "Top"],
  ["bottom", "Bottom"]
]

const SheetDemoMessage = UiSchema.TaggedEnum({
  OpenedSheet: { side: Side },
  ToggledSheet: { open: Schema.Boolean },
  TypedBerth: { draft: Schema.String },
  SubmittedBerth: {}
})

const isBerth = (text: string) => /^[A-Z]\d{1,2}$/.test(text.trim())

export const SheetDemo = Html.component({
  name: "SheetDemo",
  model: Schema.Struct({
    open: Schema.Boolean,
    side: Side,
    berth: Schema.String,
    draft: Schema.String
  }),
  message: SheetDemoMessage
}).make({
  init: () => ({
    open: false,
    side: "end" as const,
    berth: "B12",
    draft: "B12"
  }),
  update: {
    OpenedSheet: ($, { side }) =>
      $.evolve({
        open: () => true,
        side: () => side,
        draft: () => $.model.berth
      }),
    ToggledSheet: ($, { open }) => $.evolve({ open: () => open }),
    TypedBerth: ($, { draft }) => $.evolve({ draft: () => draft }),
    // Refused: a berth is one letter and one or two digits.
    SubmittedBerth: ($) =>
      isBerth($.model.draft)
        ? $.evolve({ open: () => false, berth: () => $.model.draft.trim() })
        : $.model
  },
  view: (h, model) => {
    const wrong = !isBerth(model.draft)

    return h.div.class("flex flex-col items-center gap-3").children(
      h.div.class("flex flex-wrap justify-center gap-2").children(
        sides.map(([side, label]) =>
          Button(h, { variant: "outline" })
            .key(side)
            .attr("aria-haspopup", "dialog")
            .on("click", SheetDemoMessage.OpenedSheet({ side }))
            .children(label)
        )
      ),
      Sheet(h).pipe(
        Sheet.open(
          model.open,
          (open) => SheetDemoMessage.ToggledSheet({ open })
        )
      ).children(
        SheetBackdrop(h),
        SheetContent(h, { side: model.side }).children(
          SheetHeader(h).children(
            SheetTitle(h).children("Edit mooring"),
            SheetDescription(h).children(
              "The harbour office sees the new berth as soon as you save."
            )
          ),
          h.form.class("flex min-h-0 flex-1 flex-col")
            .on("submit", SheetDemoMessage.SubmittedBerth(), {
              preventDefault: true
            })
            .children(
              SheetBody(h).children(
                h.div.class("grid gap-2").children(
                  Label(h).attr("for", h.id("berth")).children("Berth"),
                  Input.text(h, {
                    input: InputControl(h).attrs({
                      id: h.id("berth"),
                      "aria-invalid": wrong ? "true" : undefined,
                      "aria-describedby": wrong ? h.id("error") : undefined
                    }),
                    value: model.draft,
                    onChange: (draft) => SheetDemoMessage.TypedBerth({ draft })
                  }),
                  wrong &&
                    h.p.class("text-destructive text-sm").attr(
                      "id",
                      h.id("error")
                    )
                      .children(
                        "A berth is a capital letter and one or two digits, such as B12."
                      )
                )
              ),
              SheetFooter(h).children(
                Button(h).attr("type", "submit").children(
                  "Save"
                ),
                SheetClose(h)(
                  Button(h, { variant: "outline" }).children("Cancel")
                )
              )
            ),
          SheetCloseButton(h)
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(
        `Moored at ${model.berth}`
      )
    )
  }
})
