// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/input"
import { Icon } from "@/registry/new-york/lib/icon"
import { DownloadIcon } from "@/registry/new-york/lib/icons"
import { TicketIcon } from "@/registry/new-york/lib/more-icons"
import { Button } from "@/registry/new-york/ui/button"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"
import {
  DownloadQrCode,
  QrCode,
  qrCodeBytes,
  QrCodeLevel,
  QrCodeOverlay,
  qrCodeRoom
} from "@/registry/new-york/ui/qr-code"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const levels = QrCodeLevel.literals

const QrCodeDemoMessage = UiSchema.TaggedEnum({
  TypedLink: { link: Schema.String },
  ChoseLevel: { level: QrCodeLevel },
  ToggledLogo: {},
  ClickedDownload: { type: Schema.Literals(["png", "svg"]) }
})

export const QrCodeDemo = Html.component({
  name: "QrCodeDemo",
  model: Schema.Struct({
    link: Schema.String,
    level: QrCodeLevel,
    logo: Schema.Boolean,
    note: Schema.String
  }),
  message: QrCodeDemoMessage
}).make({
  init: () => ({
    link: "https://example.com/tickets/4821",
    level: "M",
    logo: false,
    note: "Point a phone's camera at it."
  }),
  update: {
    // The text stays, but there's no code while it's too long.
    TypedLink: ($, { link }) => $.evolve({ link: () => link }),
    // Refused: a logo hides squares that only H can spare.
    ChoseLevel: ($, { level }) =>
      $.model.logo && level !== "H"
        ? $.evolve({
          note: () => "With a logo in the middle, the code needs level H."
        })
        : $.evolve({
          level: () => level,
          note: () => `Error correction is ${level}.`
        }),
    ToggledLogo: ($) =>
      $.model.logo
        ? $.evolve({ logo: () => false, note: () => "Took the logo off." })
        : $.evolve({
          logo: () => true,
          level: () => "H",
          note: () =>
            "Added a logo, and raised the level to H to make up for it."
        }),
    ClickedDownload: ($, { type }) =>
      $.run(
        DownloadQrCode.make({
          value: $.model.link,
          level: $.model.level,
          type
        })
      )
  },
  view: (h, model) => {
    const room = qrCodeRoom(model.level)
    const over = qrCodeBytes(model.link) - room

    const long = over > 0
      ? `That's ${over} too many. Level ${model.level} holds ${room} bytes.`
      : undefined

    const problem = model.link === "" ? "Type a link to see its code." : long

    return h.div.class("flex w-full max-w-sm flex-col items-center gap-4")
      .children(
        h.div.class("relative").children(
          problem === undefined
            ? QrCode(h, {
              value: model.link,
              level: model.level,
              class: "size-44"
            }).key("code").attr("aria-label", `Code for ${model.link}`)
            : h.div.key("none").class(
              "text-muted-foreground grid size-44 place-items-center rounded-lg border border-dashed p-4 text-center text-sm"
            ).children("No code"),
          problem === undefined && model.logo &&
            QrCodeOverlay(h).children(Icon(h, TicketIcon))
        ),
        h.div.class("grid w-full gap-2").children(
          Label(h).attr("for", h.id("link")).children("Link"),
          Input.text(h, {
            input: InputControl(h).attrs({
              id: h.id("link"),
              "aria-invalid": problem === undefined ? undefined : "true",
              "aria-describedby": h.id("note")
            }),
            value: model.link,
            onChange: (link) => QrCodeDemoMessage.TypedLink({ link })
          })
        ),
        h.div.class("flex w-full flex-wrap justify-between gap-2").children(
          h.div.attrs({ role: "group", "aria-label": "Error correction" })
            .class("flex gap-1").children(
              levels.map((level) =>
                Button(h, {
                  variant: level === model.level ? "default" : "outline",
                  size: "icon"
                })
                  .key(level)
                  .attr(
                    "aria-pressed",
                    level === model.level ? "true" : "false"
                  )
                  .on("click", QrCodeDemoMessage.ChoseLevel({ level }))
                  .children(level)
              )
            ),
          Button(h, { variant: model.logo ? "default" : "outline" })
            .attr("aria-pressed", model.logo ? "true" : "false")
            .on("click", QrCodeDemoMessage.ToggledLogo())
            .children(Icon(h, TicketIcon), "Logo"),
          h.div.class("flex gap-1").children(
            (["png", "svg"] as const).map((type) =>
              Button(h, { variant: "outline" })
                .key(type)
                .attr("aria-label", `Download ${type.toUpperCase()}`)
                .disabled(problem !== undefined)
                .on("click", QrCodeDemoMessage.ClickedDownload({ type }))
                .children(Icon(h, DownloadIcon), type.toUpperCase())
            )
          )
        ),
        h.output.attr("id", h.id("note")).class(
          "text-muted-foreground w-full text-sm"
        ).children(problem ?? model.note)
      )
  }
})
