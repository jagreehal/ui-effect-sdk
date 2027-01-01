import { Icon } from "@/registry/new-york/lib/icon"
import { DownloadIcon } from "@/registry/new-york/lib/icons"
import { Button } from "@/registry/new-york/ui/button"
import { inputClass } from "@/registry/new-york/ui/input"
import {
  DownloadSignature,
  SignaturePad
} from "@/registry/new-york/ui/signature-pad"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const SignaturePadDemoMessage = UiSchema.TaggedEnum({
  ChangedSignature: { strokes: Schema.Array(Schema.String) },
  TypedName: { name: Schema.String },
  ClickedAccept: {},
  ClickedDownload: { format: Schema.Literals(["svg", "png"]) }
})

export const SignaturePadDemo = Html.component({
  name: "SignaturePadDemo",
  model: Schema.Struct({
    strokes: Schema.Array(Schema.String),
    name: Schema.String,
    lease: Schema.Literals(["open", "accepted"]),
    note: Schema.String
  }),
  message: SignaturePadDemoMessage
}).make({
  init: () => ({
    strokes: [],
    name: "",
    lease: "open",
    note: "Draw your signature, or type your name."
  }),
  update: {
    // Refused: a signed lease doesn't change.
    ChangedSignature: ($, { strokes }) =>
      $.model.lease === "accepted"
        ? $.evolve({
          note: () => "You've accepted the lease, so the signature is final."
        })
        : $.evolve({
          strokes: () => strokes,
          note: () =>
            strokes.length === 0
              ? "The pad is empty."
              : `${strokes.length} ${
                strokes.length === 1 ? "stroke" : "strokes"
              }.`
        }),
    TypedName: ($, { name }) =>
      $.model.lease === "accepted" ? $.model : $.evolve({ name: () => name }),
    // Refused: nobody has signed.
    ClickedAccept: ($) =>
      $.model.strokes.length === 0 && $.model.name.trim() === ""
        ? $.evolve({ note: () => "Sign or type your name first." })
        : $.evolve({
          lease: () => "accepted" as const,
          note: () =>
            $.model.strokes.length === 0
              ? `Accepted by ${$.model.name.trim()}.`
              : "Accepted with your signature."
        }),
    ClickedDownload: ($, { format }) =>
      $.run(DownloadSignature.make({ strokes: $.model.strokes, format }))
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-md flex-col gap-3 text-sm").children(
      h.p.class("font-medium").children("Sign the lease"),
      SignaturePad(h, {
        props: { label: "Signature", strokes: model.strokes },
        onEmit: ({ strokes }) =>
          SignaturePadDemoMessage.ChangedSignature({ strokes })
      }),
      h.input
        .class(inputClass)
        .attrs({
          "aria-label": "Or type your full name",
          placeholder: "Or type your full name",
          autocomplete: "name",
          readonly: model.lease === "accepted" ? "" : undefined
        })
        .value(model.name)
        .on(
          "input",
          ({ value: name }) => SignaturePadDemoMessage.TypedName({ name })
        ),
      h.div.class("flex flex-wrap items-center gap-2").children(
        (["svg", "png"] as const).map((format) =>
          Button(h, { variant: "outline" })
            .key(format)
            .disabled(model.strokes.length === 0)
            .on("click", SignaturePadDemoMessage.ClickedDownload({ format }))
            .children(Icon(h, DownloadIcon), format.toUpperCase())
        ),
        Button(h, { class: "ms-auto" })
          .key("accept")
          .on("click", SignaturePadDemoMessage.ClickedAccept())
          .children("Accept")
      ),
      h.output.class("text-muted-foreground").children(model.note)
    )
})
