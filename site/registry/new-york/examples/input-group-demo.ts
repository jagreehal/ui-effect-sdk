// Register the elements once, at your app's entry point:
// import "@ui-sdk/web/input" and import "@ui-sdk/web/textarea"
import { Icon } from "@/registry/new-york/lib/icon"
import { ArrowUpIcon, SearchIcon, XIcon } from "@/registry/new-york/lib/icons"
import { Input, InputControl } from "@/registry/new-york/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  inputGroupControlClass
} from "@/registry/new-york/ui/input-group"
import { Textarea, TextareaControl } from "@/registry/new-york/ui/textarea"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const birds = ["Avocet", "Curlew", "Dunlin", "Lapwing", "Plover", "Redshank"]

const LIMIT = 40

const InputGroupDemoMessage = UiSchema.TaggedEnum({
  TypedSearch: { search: Schema.String },
  ClearedSearch: {},
  TypedNote: { note: Schema.String },
  ClickedSend: {}
})

export const InputGroupDemo = Html.component({
  name: "InputGroupDemo",
  model: Schema.Struct({
    search: Schema.String,
    note: Schema.String,
    status: Schema.String
  }),
  message: InputGroupDemoMessage
}).make({
  init: () => ({ search: "", note: "", status: "Nothing sent yet." }),
  update: {
    TypedSearch: ($, { search }) => $.evolve({ search: () => search }),
    ClearedSearch: ($) => $.evolve({ search: () => "" }),
    TypedNote: ($, { note }) => $.evolve({ note: () => note }),
    ClickedSend: ($) => {
      const note = $.model.note.trim()

      if (note === "") {
        return $.evolve({ status: () => "Write a sighting first." })
      }

      if (note.length > LIMIT) {
        return $.evolve({
          status: () => `${note.length - LIMIT} over the limit, so not sent.`
        })
      }

      return $.evolve({ note: () => "", status: () => `Sent: ${note}` })
    }
  },
  view: (h, model) => {
    const found = birds.filter((bird) =>
      bird.toLowerCase().includes(model.search.trim().toLowerCase())
    )

    const left = LIMIT - model.note.trim().length

    return h.div.class("flex w-full max-w-xs flex-col gap-4").children(
      InputGroup(h).children(
        InputGroupAddon(h).children(Icon(h, SearchIcon)),
        Input.text(h, {
          input: InputControl(h, { class: inputGroupControlClass }).attrs({
            "aria-label": "Search birds",
            placeholder: "Search birds"
          }),
          value: model.search,
          onChange: (search) => InputGroupDemoMessage.TypedSearch({ search })
        }),
        InputGroupAddon(h, { align: "inline-end" }).children(
          `${found.length} found`,
          model.search === "" ? null : InputGroupButton(h)
            .key("clear")
            .attr("aria-label", "Clear search")
            .on("click", InputGroupDemoMessage.ClearedSearch())
            .children(Icon(h, XIcon))
        )
      ),
      h.p.class("text-sm").children(
        found.length === 0 ? "No bird by that name." : found.join(", ")
      ),
      InputGroup(h).children(
        Textarea.text(h, {
          input: TextareaControl(h, { class: inputGroupControlClass }).attrs({
            "aria-label": "Sighting",
            "aria-invalid": left < 0 ? "true" : undefined,
            placeholder: "What did you see?"
          }),
          value: model.note,
          onChange: (note) => InputGroupDemoMessage.TypedNote({ note })
        }),
        InputGroupAddon(h, { align: "block-end" }).children(
          `${left} left`,
          InputGroupButton(h, { variant: "default", class: "ms-auto" })
            .attr("aria-label", "Send")
            .on("click", InputGroupDemoMessage.ClickedSend())
            .children(Icon(h, ArrowUpIcon))
        )
      ),
      h.output.class("text-muted-foreground text-sm").children(model.status)
    )
  }
})
