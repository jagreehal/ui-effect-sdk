import { Clipboard } from "@/registry/new-york/ui/clipboard"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const ClipboardDemoMessage = UiSchema.TaggedEnum({ CopiedLink: {} })

export const ClipboardDemo = Html.component({
  name: "ClipboardDemo",
  model: Schema.Struct({ copies: Schema.Number }),
  message: ClipboardDemoMessage
}).make({
  init: () => ({ copies: 0 }),
  update: {
    CopiedLink: ($) => $.evolve({ copies: (copies) => copies + 1 })
  },
  view: (h, { copies }) =>
    h.div.class("flex w-full max-w-xs flex-col gap-3").children(
      Clipboard(h, {
        props: {
          label: "Invite link",
          value: "https://example.com/crew/join/north-bay"
        },
        onEmit: { Copied: () => ClipboardDemoMessage.CopiedLink() }
      }),
      h.output.class("text-muted-foreground text-sm").children(
        copies === 0
          ? "Anyone with the link can join the crew."
          : `Copied ${copies === 1 ? "once" : `${copies} times`}.`
      )
    )
})
